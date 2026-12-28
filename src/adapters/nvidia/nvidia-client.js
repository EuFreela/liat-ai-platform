import OpenAI from 'openai';
import { env } from '../../config/env.js';

let nvidiaClient = null;

export class NvidiaClient {
  static getInstance() {
    if (!nvidiaClient) {
      if (!env.NVIDIA_API_KEY) {
        throw new Error('NVIDIA_API_KEY não configurada');
      }

      nvidiaClient = new OpenAI({
        apiKey: env.NVIDIA_API_KEY,
        baseURL: env.NVIDIA_BASE_URL,
      });
    }

    return nvidiaClient;
  }

  static async chatCompletions(messages, tools = [], toolChoice = 'auto') {
    const client = NvidiaClient.getInstance();

    const response = await client.chat.completions.create({
      model: env.NVIDIA_MODEL,
      temperature: env.NVIDIA_TEMPERATURE,
      messages,
      tools: tools.length > 0 ? tools : undefined,
      tool_choice: toolChoice,
      stream: false,
    });

    return response;
  }

  static reset() {
    nvidiaClient = null;
  }
}
