import express from 'express';
import { McpClient } from '../adapters/mcp/mcp-client.js';
import { NvidiaClient } from '../adapters/nvidia/nvidia-client.js';
import { env } from '../config/env.js';
import { liatContextService } from '../services/liat-context.service.js';
import { conversationService } from '../services/conversation.service.js';

export function healthRoutes() {
  const router = express.Router();

  router.get('/', async (req, res) => {
    let mcpConnected = false;
    let mcpTools = [];

    try {
      mcpConnected = McpClient.isConnected();
      if (mcpConnected) {
        mcpTools = await McpClient.listTools();
      } else {
        // Health check não deve forçar conexão - apenas reporta estado
        mcpTools = [];
      }
    } catch (error) {
      console.error('[Health] Erro ao verificar MCP:', error.message);
    }

    let nvidiaConfigured = false;
    try {
      NvidiaClient.getInstance();
      nvidiaConfigured = !!env.NVIDIA_API_KEY;
    } catch (error) {
      nvidiaConfigured = false;
    }

    let liatContextLoaded = false;
    let liatContextLoadedAt = null;
    try {
      liatContextLoaded = liatContextService.isLoaded();
      if (liatContextLoaded) {
        const ctx = liatContextService.getContext();
        liatContextLoadedAt = ctx.loadedAt;
      }
    } catch (error) {
      liatContextLoaded = false;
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
        liat_context: {
          carregado: liatContextLoaded,
          carregado_em: liatContextLoadedAt,
        },
      },
    });
  });

  return router;
}
