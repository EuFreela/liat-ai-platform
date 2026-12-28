import dotenv from 'dotenv';

dotenv.config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variável de ambiente obrigatória não definida: ${name}`);
  }
  return value;
}

export const env = {
  // Servidor
  PORT: parseInt(process.env.PORT || '3000', 10),
  CHAT_SERVER_PORT: parseInt(process.env.CHAT_SERVER_PORT || '3000', 10),

  // MCP
  MCP_URL: process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp',

  // NVIDIA NIM
  NVIDIA_API_KEY: process.env.NVIDIA_API_KEY || '',
  NVIDIA_BASE_URL: process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1',
  NVIDIA_MODEL: process.env.NVIDIA_MODEL || 'nvidia/nemotron-3.5-super-vl-120b-a12b',
  NVIDIA_TEMPERATURE: parseFloat(process.env.NVIDIA_TEMPERATURE || '0.7'),

  // CORS
  CHAT_CORS_ORIGIN: process.env.CHAT_CORS_ORIGIN || '*',

  // Rate limit
  MAX_MENSAGENS_POR_MINUTO: parseInt(process.env.MAX_MENSAGENS_POR_MINUTO || '10', 10),
  JANELA_RATE_LIMIT_MINUTOS: parseInt(process.env.JANELA_RATE_LIMIT_MINUTOS || '1', 10),

  // Limites
  MAX_MESSAGE_LENGTH: parseInt(process.env.MAX_MESSAGE_LENGTH || '1000', 10),
  MAX_HISTORY_MESSAGES: parseInt(process.env.MAX_HISTORY_MESSAGES || '50', 10),
  CONVERSATION_TTL_MINUTES: parseInt(process.env.CONVERSATION_TTL_MINUTES || '60', 10),
  MAX_TOOL_ITERATIONS: parseInt(process.env.MAX_TOOL_ITERATIONS || '5', 10),
};

export function validateEnv() {
  const errors = [];

  if (!env.NVIDIA_API_KEY) {
    errors.push('NVIDIA_API_KEY não definida');
  }

  if (!env.NVIDIA_MODEL) {
    errors.push('NVIDIA_MODEL não definida');
  }

  if (!env.MCP_URL) {
    errors.push('MCP_URL não definida');
  }

  if (errors.length > 0) {
    throw new Error(`Erro de configuração: ${errors.join(', ')}`);
  }
}
