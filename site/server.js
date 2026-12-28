import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { createProxyMiddleware } from 'http-proxy-middleware';

dotenv.config();

const app = express();
const PORT = process.env.CHAT_SERVER_PORT || 3000;

app.use(cors({ origin: process.env.CHAT_CORS_ORIGIN || '*' }));
app.use(express.json());

// Serve os arquivos estáticos do build do Vite (inclui o chat.html)
app.use(express.static('dist'));

// Rota do chat: proxy para a NVIDIA (NIM)
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Mensagem não fornecida' });
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    const baseUrl = process.env.NVIDIA_BASE_URL || 'https://integrate.api.nvidia.com/v1';
    const model = process.env.NVIDIA_MODEL || 'nemotron';
    const temperature = parseFloat(process.env.NVIDIA_TEMPERATURE) || 0.7;

    if (!apiKey || apiKey === 'SUA_CHAVE_NVIDIA_AQUI') {
      return res.status(500).json({ error: 'NVIDIA_API_KEY não configurada no servidor' });
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'system',
            content: 'Você é a Liat, uma assistente amigável e criativa. Responda em português do Brasil, de forma acolhedora e direta.'
          },
          { role: 'user', content: message }
        ],
        temperature,
        stream: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Erro NVIDIA:', response.status, errorText);
      return res.status(response.status).json({ error: `Erro da NVIDIA: ${response.status}` });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'Desculpe, não consegui gerar uma resposta.';

    res.json({ reply });
  } catch (error) {
    console.error('Erro no servidor do chat:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Liat rodando em http://localhost:${PORT}`);
});
