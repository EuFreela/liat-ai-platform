import {
  Client,
} from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const MCP_URL = process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp';
const MCP_BASE_URL = MCP_URL.replace(/\/mcp.*$/, '');

let client = null;
let transport = null;
let connected = false;
let toolsCache = [];
let connectionLock = null;
let sessionId = null;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function wakeUpServer() {
  try {
    console.log('[MCP] Tentando acordar servidor em', MCP_BASE_URL);
    const response = await fetch(MCP_BASE_URL, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    if (response.ok) {
      const data = await response.json().catch(() => ({}));
      console.log('[MCP] Servidor acordado:', data.service || 'OK');
      return true;
    } else {
      console.warn('[MCP] Falha ao acordar servidor:', response.status);
      return false;
    }
  } catch (error) {
    console.error('[MCP] Erro ao acordar servidor:', error.message);
    return false;
  }
}

function isSessionError(error) {
  if (!error) return false;
  const message = error.message || String(error);
  return (
    message.includes('Session not found') ||
    message.includes('session not found') ||
    message.includes('-32001') ||
    message.includes('Invalid session') ||
    message.includes('session expired')
  );
}

async function acquireLock() {
  while (connectionLock) {
    await sleep(50);
  }
  connectionLock = true;
}

function releaseLock() {
  connectionLock = false;
}

async function createTransport() {
  return new StreamableHTTPClientTransport(new URL(MCP_URL));
}

async function initializeClient(newTransport) {
  const newClient = new Client({
    name: 'liat-chat',
    version: '1.0.0',
  });

  await newClient.connect(newTransport);
  return newClient;
}

async function loadTools(newClient) {
  try {
    const { tools } = await newClient.listTools();
    toolsCache = tools || [];
  } catch (error) {
    console.error('[MCP] Falha ao listar ferramentas:', error.message);
    toolsCache = [];
  }
}

async function doConnect(forceNew = false) {
  await acquireLock();
  try {
    if (connected && client && transport && !forceNew) {
      return client;
    }

    console.log('[MCP] Iniciando conexão...');

    // Tenta acordar o servidor (Render hiberna após inatividade)
    await wakeUpServer();
    // Pequeno delay para o servidor ficar pronto
    await sleep(1500);

    if (transport) {
      try {
        transport.close();
      } catch (e) {
        // ignora erros de fechamento
      }
      transport = null;
    }
    client = null;
    connected = false;
    toolsCache = [];

    transport = await createTransport();
    client = await initializeClient(transport);
    connected = true;

    console.log('[MCP] Conexão estabelecida com sucesso');
    await loadTools(client);

    return client;
  } catch (error) {
    connected = false;
    client = null;
    transport = null;
    toolsCache = [];
    console.error('[MCP] Falha na conexão:', error.message);
    throw error;
  } finally {
    releaseLock();
  }
}

export class McpClient {
  static async connect(forceNew = false) {
    return doConnect(forceNew);
  }

  static async ensureConnected() {
    if (connected && client && transport) {
      return client;
    }
    return doConnect();
  }

  static async listTools() {
    try {
      await McpClient.ensureConnected();
      return toolsCache;
    } catch (error) {
      if (isSessionError(error)) {
        console.warn('[MCP] Sessão expirada ao listar ferramentas, reconectando...');
        await doConnect(true);
        return toolsCache;
      }
      throw error;
    }
  }

  static async callTool(name, arguments_) {
    let attempt = 0;
    const maxAttempts = 2;

    while (attempt < maxAttempts) {
      attempt++;

      try {
        await McpClient.ensureConnected();

        // Garante que argumentos sejam um objeto JavaScript, nunca string
        let parsedArgs = arguments_;
        if (typeof parsedArgs === 'string') {
          try {
            parsedArgs = JSON.parse(parsedArgs);
          } catch (e) {
            console.error(`[MCP] Falha ao fazer parse dos argumentos da tool "${name}":`, e.message);
            parsedArgs = {};
          }
        }
        if (typeof parsedArgs !== 'object' || parsedArgs === null || Array.isArray(parsedArgs)) {
          parsedArgs = {};
        }

        const result = await client.callTool({
          name,
          arguments: parsedArgs,
        });
        return { ok: true, result };
      } catch (error) {
        console.error(`[MCP] Erro ao executar tool "${name}" (tentativa ${attempt}/${maxAttempts}):`, error.message);

        if (isSessionError(error)) {
          console.warn('[MCP] Sessão inválida/expirada detectada, forçando reconexão...');
          connected = false;
          client = null;
          transport = null;
          toolsCache = [];
          // Pequeno delay antes de retry
          await sleep(200);
          continue;
        }

        // Erro de conexão/rede - tenta acordar servidor antes de retry
        if (attempt < maxAttempts) {
          console.warn('[MCP] Erro de conexão, tentando acordar servidor...');
          await wakeUpServer();
          await sleep(2000);
          connected = false;
          client = null;
          transport = null;
          toolsCache = [];
          continue;
        }

        if (attempt >= maxAttempts) {
          return { ok: false, error: error.message };
        }
        await sleep(100 * attempt);
      }
    }

    return { ok: false, error: 'Máximo de tentativas excedido' };
  }

  static isConnected() {
    return connected;
  }

  static async disconnect() {
    console.log('[MCP] Encerrando conexão...');
    connected = false;
    toolsCache = [];
    client = null;
    if (transport) {
      try {
        transport.close();
        console.log('[MCP] Transporte fechado');
      } catch (error) {
        console.error('[MCP] Erro ao fechar transporte:', error.message);
      }
      transport = null;
    }
  }

  static getSessionId() {
    return sessionId;
  }

  static setSessionId(id) {
    sessionId = id;
  }
}

export { toolsCache };