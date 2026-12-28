import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { env } from './src/config/env.js';
import { validateEnv } from './src/config/env.js';
import { errorHandler } from './src/middleware/error-handler.js';
import { rateLimitMiddleware } from './src/middleware/rate-limit.js';
import { chatRoutes } from './src/routes/chat.routes.js';
import { healthRoutes } from './src/routes/health.routes.js';
import { McpClient } from './src/adapters/mcp/mcp-client.js';
import { liatContextService } from './src/services/liat-context.service.js';
import { conversationService } from './src/services/conversation.service.js';

dotenv.config();

let app = null;
let server = null;

async function startServer() {
  // 1. Validar variáveis de ambiente
  try {
    validateEnv();
  } catch (error) {
    console.error(`[ERRO] ${error.message}`);
    process.exit(1);
  }

  // 2. Conectar ao MCP
  console.log('[MCP] Conectando...');
  try {
    await McpClient.connect();
    const tools = await McpClient.listTools();
    console.log(`[MCP] Conectado. ${tools.length} ferramenta(s) disponível(es).`);

    // 3. Confirmar ferramentas obrigatórias
    const toolNames = tools.map((t) => t.name);
    const requiredTools = ['get_identity', 'get_personality', 'get_instructions'];
    const missing = requiredTools.filter((t) => !toolNames.includes(t));

    if (missing.length > 0) {
      console.error(`[ERRO] Ferramentas MCP obrigatórias não encontradas: ${missing.join(', ')}`);
      console.error('[SERVIDOR] Não é possível iniciar sem o contexto oficial da Liat.');
      await McpClient.disconnect();
      process.exit(1);
    }
  } catch (error) {
    console.error(`[MCP] Falha na conexão: ${error.message}`);
    console.error('[SERVIDOR] Não é possível iniciar sem conexão com o MCP.');
    process.exit(1);
  }

  // 4. Carregar contexto da Liat (identidade, personalidade, instruções)
  console.log('[LIAT CONTEXT] Carregando contexto oficial...');
  try {
    const context = await liatContextService.loadContext();

    // Validar que todos os dados estão presentes
    if (!context.identity || !context.personality || !context.instructions) {
      console.error('[ERRO] Contexto da Liat incompleto.');
      console.error('[SERVIDOR] Encerrando inicialização.');
      await McpClient.disconnect();
      process.exit(1);
    }

    // 5. Inicializar ConversationService com o contexto
    await conversationService.initialize(context);
    console.log('[SERVER] Pronto para receber mensagens.');
  } catch (error) {
    console.error(`[LIAT CONTEXT] Falha ao carregar contexto: ${error.message}`);
    console.error('[SERVIDOR] Não é possível iniciar sem o contexto oficial da Liat.');
    await McpClient.disconnect();
    process.exit(1);
  }

  // 6. Configurar Express apenas após o contexto estar carregado
  app = express();
  const PORT = env.PORT;

  app.use(cors({ origin: env.CHAT_CORS_ORIGIN }));
  app.use(express.json({ limit: '10kb' }));

  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    next();
  });

  // Rotas da API
  app.use('/api/chat', rateLimitMiddleware(), chatRoutes());
  app.use('/api/health', healthRoutes());

  // Arquivos estáticos (build do Vite)
  app.use(express.static('dist'));

  // Middleware de erro
  app.use(errorHandler());

  server = app.listen(PORT, () => {
    console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
    console.log(`MCP: ${env.MCP_URL}`);
    console.log(`NVIDIA Modelo: ${env.NVIDIA_MODEL}`);
    console.log(`Rate limit: ${env.MAX_MENSAGENS_POR_MINUTO} msg/${env.JANELA_RATE_LIMIT_MINUTOS}min`);
    console.log('--- Arquitetura: Express + NVIDIA NIM + MCP SDK ---');
  });

  // Desconexão graceful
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

// Iniciar o servidor de forma assíncrona
startServer().catch((error) => {
  console.error(`[ERRO FATAL] ${error.message}`);
  process.exit(1);
});
