import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const MCP_URL = process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp';

const client = new Client({
  name: 'liat-chat',
  version: '1.0.0',
});

let connected = false;
let transport = null;
let toolsCache = [];

export async function conectarMCP() {
  if (connected && client) {
    return client;
  }

  transport = new StreamableHTTPClientTransport(new URL(MCP_URL));
  await client.connect(transport);
  connected = true;

  console.log('Conectado ao Liat-MCP via Streamable HTTP');

  try {
    const { tools } = await client.listTools();
    toolsCache = tools;
    console.log('Ferramentas MCP disponíveis:', tools.map((t) => t.name));
  } catch (e) {
    console.error('Erro ao listar tools MCP:', e.message);
  }

  return client;
}

export async function executarFerramenta(nome, argumentos) {
  if (!connected) {
    await conectarMCP();
  }

  return await client.callTool({
    name: nome,
    arguments: argumentos,
  });
}

export function getTools() {
  return toolsCache;
}

export function desconectarMCP() {
  connected = false;
  toolsCache = [];
  if (transport) {
    try {
      transport.close();
    } catch (e) {
      /* ignora */
    }
  }
}
