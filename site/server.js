import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || process.env.CHAT_SERVER_PORT || 3000;

// Endpoint do servidor MCP da Liat (Render — pode hibernar)
const MCP_URL = process.env.MCP_URL || 'https://liat-mcp.onrender.com/mcp';

// ==================== CONFIGURAÇÃO DE LIMITE ====================
const MAX_MENSAGENS = parseInt(process.env.MAX_MENSAGENS_POR_MINUTO) || 10;
const JANELA_MINUTOS = parseInt(process.env.JANELA_RATE_LIMIT_MINUTOS) || 1;

const rateLimitStore = new Map();

function verificarRateLimit(ip) {
  const agora = Date.now();
  const registro = rateLimitStore.get(ip);

  if (!registro || agora > registro.resetTime) {
    rateLimitStore.set(ip, { count: 1, resetTime: agora + JANELA_MINUTOS * 60 * 1000 });
    return { permitido: true, restante: MAX_MENSAGENS - 1 };
  }

  if (registro.count >= MAX_MENSAGENS) {
    return {
      permitido: false,
      restante: 0,
      retryAfter: Math.ceil((registro.resetTime - agora) / 1000),
    };
  }

  registro.count++;
  return { permitido: true, restante: MAX_MENSAGENS - registro.count };
}

app.use('/api/chat', (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress || 'desconhecido';
  const resultado = verificarRateLimit(ip);

  res.set('X-RateLimit-Limit', MAX_MENSAGENS);
  res.set('X-RateLimit-Remaining', resultado.restante);

  if (!resultado.permitido) {
    res.set('Retry-After', resultado.retryAfter || 60);
    return res.status(429).json({
      error: 'limite_excedido',
      mensagem: `Você atingiu o limite de ${MAX_MENSAGENS} mensagem(ns) por ${JANELA_MINUTOS} minuto(s). Tente novamente em ${resultado.retryAfter || 60} segundos.`,
    });
  }

  next();
});

// ==================== MIDDLEWARES ====================
app.use(cors({ origin: process.env.CHAT_CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '10kb' }));

app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'no-referrer');
  next();
});

// Serve os arquivos estáticos do build do Vite (inclui o chat.html)
app.use(express.static('dist'));

// Rota de saúde
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', servico: 'Liat Chat', mcp: MCP_URL });
});

// Resposta padrão quando o MCP está processando/hibernando
const RESPOSTA_PROCESSANDO = 'Estou processando, pergunte daqui 20 segundos. 🤍';

// Rota do chat: proxy para o MCP da Liat no Render
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Mensagem não fornecida' });
    }

    if (message.length > 1000) {
      return res.status(400).json({ error: 'Mensagem muito longa (máximo 1000 caracteres).' });
    }

    // Monta requisição no formato JSON-RPC 2.0 (protocolo MCP)
    const mcpRequest = {
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'message',
      params: {
        content: message,
      },
    };

    let mcpOk = false;
    let mcpReply = '';

    try {
      const response = await fetch(MCP_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify(mcpRequest),
        // Tempo maior para dar tempo do Render sair da hibernação ou processar
        signal: AbortSignal.timeout(25000),
      });

      if (response.ok) {
        const text = await response.text();

        let data;
        try {
          data = JSON.parse(text);
        } catch (e) {
          // Não é JSON — retorna texto plano como resposta
          return res.json({ reply: text || 'Resposta recebida da Liat.' });
        }

        // Se o MCP respondeu com JSON-RPC error, o servidor está VIVO (não hibernando)
        if (data && data.error) {
          console.error('MCP JSON-RPC error:', data.error);
          return res.json({ reply: RESPOSTA_PROCESSANDO });
        }

        // Extrai resposta de vários formatos possíveis
        mcpReply =
          data?.result?.content ||
          data?.result?.reply ||
          data?.result?.message ||
          data?.reply ||
          data?.message ||
          data?.content ||
          '';

        if (mcpReply) {
          mcpOk = true;
        }
      } else {
        console.error('MCP HTTP error:', response.status);
      }
    } catch (error) {
      console.error('Erro ao chamar MCP:', error);
      // Falha de rede, timeout, DNS — servidor pode estar hibernando
    }

    // Se chegou aqui, o MCP não retornou uma resposta válida
    // O chat continua funcionando, apenas avisa que está processando
    return res.json({ reply: mcpOk ? mcpReply : RESPOSTA_PROCESSANDO });
  } catch (error) {
    console.error('Erro interno:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
  console.log(`MCP: ${MCP_URL}`);
  console.log(`Rate limit: ${MAX_MENSAGENS} mensagem(ns) por ${JANELA_MINUTOS} minuto(s) por IP`);
});
