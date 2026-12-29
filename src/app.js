import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { env } from './config/env.js';
import { errorHandler } from './middleware/error-handler.js';
import { rateLimitMiddleware } from './middleware/rate-limit.js';
import { chatRoutes } from './routes/chat.routes.js';
import { healthRoutes } from './routes/health.routes.js';
import { McpClient } from './adapters/mcp/mcp-client.js';
import { liatContextService } from './services/liat-context.service.js';
import { conversationService } from './services/conversation.service.js';

dotenv.config();

let initialized = false;

async function ensureInitialized() {
  if (initialized) return;

  // 1. Validar variáveis de ambiente
  const { validateEnv } = await import('./config/env.js');
  try {
    validateEnv();
  } catch (error) {
    console.error(`[ERRO] ${error.message}`);
  }

  // 2. Conectar ao MCP
  try {
    await McpClient.connect();
    const tools = await McpClient.listTools();
    const toolNames = tools.map((t) => t.name);
    const requiredTools = ['get_identity', 'get_personality', 'get_instructions'];
    const missing = requiredTools.filter((t) => !toolNames.includes(t));

    if (missing.length > 0) {
      console.error(`[ERRO] Ferramentas MCP obrigatórias não encontradas: ${missing.join(', ')}`);
    }
  } catch (error) {
    console.error(`[MCP] Falha na conexão: ${error.message}`);
  }

  // 3. Carregar contexto da Liat
  try {
    const context = await liatContextService.loadContext();
    if (context.identity && context.personality && context.instructions) {
      await conversationService.initialize(context);
    } else {
      console.error('[ERRO] Contexto da Liat incompleto.');
    }
  } catch (error) {
    console.error(`[LIAT CONTEXT] Falha ao carregar contexto: ${error.message}`);
  }

  initialized = true;
}

const app = express();

app.use(cors({ origin: env.CHAT_CORS_ORIGIN }));
app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  next();
});

// Middleware de inicialização garante que MCP e contexto estejam prontos
app.use(async (req, res, next) => {
  await ensureInitialized();
  next();
});

// Rotas da API
app.use('/api/chat', rateLimitMiddleware(), chatRoutes());
app.use('/api/health', healthRoutes());

// Middleware de erro
app.use(errorHandler());

export { app };
export { ensureInitialized };
