import { endpoint } from '../config/env.js';

const API_BASE = '/api';

export const chatService = {
  async sendMessage(message, conversationId) {
    const response = await fetch(`${API_BASE}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, conversationId }),
    });

    if (!response.ok) {
      throw new Error('Erro ao conectar com a Liat');
    }

    return response.json();
  },

  async clearConversation(conversationId) {
    const response = await fetch(`${API_BASE}/chat/limpar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversationId }),
    });

    if (!response.ok) {
      throw new Error('Erro ao limpar conversa');
    }

    return response.json();
  },

  async health() {
    const response = await fetch(`${API_BASE}/health`);
    if (!response.ok) {
      throw new Error('Servidor indisponível');
    }
    return response.json();
  },
};
