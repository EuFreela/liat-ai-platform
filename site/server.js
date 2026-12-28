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

dotenv.config();

try {
  validateEnv();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const app = express();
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

// Desconexão graceful
process.on('SIGTERM', async () => {
  console.log('[Servidor] Encerrando...');
  await McpClient.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Servidor] Encerrando...');
  await McpClient.disconnect();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
  console.log(`MCP: ${env.MCP_URL}`);
  console.log(`NVIDIA Modelo: ${env.NVIDIA_MODEL}`);
  console.log(`Rate limit: ${env.MAX_MENSAGENS_POR_MINUTO} msg/${env.JANELA_RATE_LIMIT_MINUTOS}min`);
  console.log('--- Arquitetura: Express + NVIDIA NIM + MCP SDK ---');
});
