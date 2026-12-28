import {
  Client,
} from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const MCP_URL = process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp';

let client = null;
let transport = null;
let connected = false;
let toolsCache = [];

export class McpClient {
  static async connect() {
    if (connected && client) {
      return client;
    }

    transport = new StreamableHTTPClientTransport(new URL(MCP_URL));
    client = new Client({
      name: 'liat-chat',
      version: '1.0.0',
    });

    await client.connect(transport);
    connected = true;

    try {
      const { tools } = await client.listTools();
      toolsCache = tools || [];
      console.log(`[MCP] Conectado. ${toolsCache.length} ferramenta(s) disponível(es):`);
      toolsCache.forEach((t) => console.log(`  - ${t.name}: ${t.description || '(sem descrição)'}`));
    } catch (error) {
      console.error('[MCP] Erro ao listar ferramentas:', error.message);
      toolsCache = [];
    }

    return client;
  }

  static async listTools() {
    if (!connected || !client) {
      await McpClient.connect();
    }
    return toolsCache;
  }

  static async callTool(name, arguments_) {
    if (!connected || !client) {
      await McpClient.connect();
    }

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

    try {
      const result = await client.callTool({
        name,
        arguments: parsedArgs,
      });
      return { ok: true, result };
    } catch (error) {
      console.error(`[MCP] Erro ao executar tool "${name}":`, error.message);
      return { ok: false, error: error.message };
    }
  }

  static isConnected() {
    return connected;
  }

  static async disconnect() {
    connected = false;
    toolsCache = [];
    client = null;
    if (transport) {
      try {
        transport.close();
      } catch (error) {
        /* ignora */
      }
      transport = null;
    }
  }
}

export { toolsCache };
