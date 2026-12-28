import express from 'express';
import { conversationService } from '../services/conversation.service.js';

export function chatRoutes() {
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {
      const { message, conversationId, attachment } = req.body;

      if (!message && !attachment) {
        return res.status(400).json({ error: 'Mensagem não fornecida' });
      }

      if (message && typeof message !== 'string') {
        return res.status(400).json({ error: 'Mensagem inválida' });
      }

      if (message && message.length > 1000) {
        return res.status(400).json({ error: 'Mensagem muito longa (máximo 1000 caracteres).' });
      }

      if (attachment && attachment.content && attachment.content.length > 10000) {
        return res.status(400).json({ error: 'Arquivo anexado muito grande (máximo 10000 caracteres).' });
      }

      const result = await conversationService.processMessage({
        message: message || '',
        conversationId,
        attachment,
      });

      return res.json({
        reply: result.reply,
        conversationId: result.conversationId,
      });
    } catch (error) {
      console.error('[Chat Route]', error);
      return res.status(500).json({
        error: 'erro_interno',
        mensagem: 'Erro ao processar mensagem.',
      });
    }
  });

      return router;
  }

  router.post('/limpar', async (req, res) => {
    try {
      const { conversationId } = req.body;
      if (conversationId) {
        conversationService.deleteConversation(conversationId);
      }
      return res.json({ ok: true });
    } catch (error) {
      console.error('[Chat Route /limpar]', error);
      return res.status(500).json({
        error: 'erro_interno',
        mensagem: 'Erro ao limpar conversa.',
      });
    }
  });

  return router;
