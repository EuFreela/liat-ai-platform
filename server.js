import dotenv from 'dotenv';
import express from 'express';
import { app } from './src/app.js';
import { McpClient } from './src/adapters/mcp/mcp-client.js';
import { env } from './src/config/env.js';

dotenv.config();

let server = null;

async function startServer() {
  try {
    const { validateEnv } = await import('./src/config/env.js');
    validateEnv();
  } catch (error) {
    console.error(`[ERRO] ${error.message}`);
    process.exit(1);
  }

  try {
    await McpClient.connect();
    const tools = await McpClient.listTools();
    const toolNames = tools.map((t) => t.name);
    const requiredTools = ['get_identity', 'get_personality', 'get_instructions'];
    const missing = requiredTools.filter((t) => !toolNames.includes(t));

    if (missing.length > 0) {
      console.error(`[ERRO] Ferramentas MCP obrigatórias não encontradas: ${missing.join(', ')}`);
      await McpClient.disconnect();
      process.exit(1);
    }
  } catch (error) {
    console.error(`[MCP] Falha na conexão: ${error.message}`);
    process.exit(1);
  }

  try {
    const { liatContextService } = await import('./src/services/liat-context.service.js');
    const { conversationService } = await import('./src/services/conversation.service.js');

    const context = await liatContextService.loadContext();

    if (!context.identity || !context.personality || !context.instructions) {
      console.error('[ERRO] Contexto da Liat incompleto.');
      await McpClient.disconnect();
      process.exit(1);
    }

    await conversationService.initialize(context);
  } catch (error) {
    console.error(`[LIAT CONTEXT] Falha ao carregar contexto: ${error.message}`);
    await McpClient.disconnect();
    process.exit(1);
  }

  // Servir arquivos estáticos do build do Vite (somente local)
  app.use(express.static('dist'));

  // SPA fallback: servir index.html para rotas não-API (React Router)
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    if (req.path.startsWith('/api')) return res.status(404).json({ error: 'Not found' });
    if (req.path.includes('.')) return res.status(404).json({ error: 'Not found' });
    return res.sendFile('index.html', { root: 'dist' });
  });

  const PORT = env.PORT;
  server = app.listen(PORT, () => {
    console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
  });

  process.on('SIGTERM', async () => {
    console.log('[Servidor] Encerrando...');
    await McpClient.disconnect();
    if (server) server.close();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    console.log('[Servidor] Encerrando...');
    await McpClient.disconnect();
    if (server) server.close();
    process.exit(0);
  });
}

startServer().catch((error) => {
  console.error(`[ERRO FATAL] ${error.message}`);
  process.exit(1);
});