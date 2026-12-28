export class ConversationRepository {
  constructor() {
    this.conversations = new Map();
  }

  _now() {
    return Date.now();
  }

  _ttlMs() {
    return env.CONVERSATION_TTL_MINUTES * 60 * 1000;
  }

  _cleanup() {
    const now = this._now();
    const ttl = this._ttlMs();

    for (const [id, conv] of this.conversations.entries()) {
      if (now - conv.lastActivity > ttl) {
        this.conversations.delete(id);
      }
    }
  }

  create(conversationId = null) {
    const id = conversationId || `conv_${this._now()}_${Math.random().toString(36).slice(2, 9)}`;

    this.conversations.set(id, {
      id,
      messages: [],
      createdAt: this._now(),
      lastActivity: this._now(),
    });

    this._cleanup();
    return id;
  }

  get(conversationId) {
    this._cleanup();
    const conv = this.conversations.get(conversationId);
    if (!conv) {
      return null;
    }
    return { ...conv, messages: [...conv.messages] };
  }

  append(conversationId, message) {
    let conv = this.conversations.get(conversationId);

    if (!conv) {
      conv = {
        id: conversationId,
        messages: [],
        createdAt: this._now(),
        lastActivity: this._now(),
      };
      this.conversations.set(conversationId, conv);
    }

    conv.messages.push({
      ...message,
      timestamp: this._now(),
    });

    // Limita o histórico
    const max = env.MAX_HISTORY_MESSAGES;
    if (conv.messages.length > max) {
      conv.messages = conv.messages.slice(-max);
    }

    conv.lastActivity = this._now();
    this._cleanup();
    return conv;
  }

  replaceMessages(conversationId, messages) {
    let conv = this.conversations.get(conversationId);

    if (!conv) {
      conv = {
        id: conversationId,
        messages: [],
        createdAt: this._now(),
        lastActivity: this._now(),
      };
      this.conversations.set(conversationId, conv);
    }

    conv.messages = messages.slice(-env.MAX_HISTORY_MESSAGES);
    conv.lastActivity = this._now();
    this._cleanup();
    return conv;
  }

  list() {
    this._cleanup();
    return Array.from(this.conversations.values()).map((c) => ({
      id: c.id,
      createdAt: c.createdAt,
      lastActivity: c.lastActivity,
      messageCount: c.messages.length,
    }));
  }

  delete(conversationId) {
    return this.conversations.delete(conversationId);
  }

  count() {
    this._cleanup();
    return this.conversations.size;
  }
}

import { env } from '../../config/env.js';

export const conversationRepository = new ConversationRepository();
