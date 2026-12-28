import { McpClient } from '../adapters/mcp/mcp-client.js';
import { NvidiaClient } from '../adapters/nvidia/nvidia-client.js';
import { env } from '../config/env.js';

export function healthRoutes() {
  const express = await import('express');
  const router = express.Router();

  router.get('/', async (req, res) => {
    let mcpConnected = false;
    let mcpTools = [];

    try {
      mcpConnected = McpClient.isConnected();
      if (!mcpConnected) {
        await McpClient.connect();
        mcpConnected = McpClient.isConnected();
      }
      mcpTools = await McpClient.listTools();
    } catch (error) {
      console.error('[Health] MCP indisponível:', error.message);
    }

    let nvidiaConfigured = false;
    try {
      NvidiaClient.getInstance();
      nvidiaConfigured = !!env.NVIDIA_API_KEY;
    } catch (error) {
      nvidiaConfigured = false;
    }

    return res.json({
      status: 'ok',
      servico: 'Liat Chat',
      timestamp: new Date().toISOString(),
      servicos: {
        http: 'online',
        mcp: {
          url: env.MCP_URL,
          conectado: mcpConnected,
          ferramentas: mcpTools.map((t) => t.name),
          total: mcpTools.length,
        },
        nvidia: {
          configurado: nvidiaConfigured,
          modelo: env.NVIDIA_MODEL,
          baseUrl: env.NVIDIA_BASE_URL,
        },
      },
    });
  });

  return router;
}
