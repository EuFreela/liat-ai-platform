import { McpClient } from '../adapters/mcp/mcp-client.js';

export class LiatContextService {
  constructor() {
    this.context = null;
    this.loaded = false;
    this.loading = false;
  }

  async loadContext() {
    // Evita múltiplas inicializações concorrentes
    if (this.loading) {
      while (this.loading) {
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
      if (this.loaded && this.context) {
        return this.context;
      }
      throw new Error('Falha ao carregar contexto da Liat durante inicialização concorrente.');
    }

    if (this.loaded && this.context) {
      return this.context;
    }

    this.loading = true;

    try {
      // Garante conexão MCP
      await McpClient.connect();
      const tools = await McpClient.listTools();

      const toolNames = tools.map((t) => t.name);

      // Verificar se as ferramentas obrigatórias existem
      const requiredTools = ['get_identity', 'get_personality', 'get_instructions'];
      const missing = requiredTools.filter((t) => !toolNames.includes(t));
      if (missing.length > 0) {
        throw new Error(`Ferramentas MCP obrigatórias não encontradas: ${missing.join(', ')}`);
      }

      // Carregar identidade
      const identityResult = await McpClient.callTool('get_identity', {});
      if (!identityResult.ok) {
        throw new Error(`Falha ao carregar identidade: ${identityResult.error}`);
      }
      const identity = this.extractTextFromMcpResult(identityResult.result);

      if (!identity || identity.trim().length === 0) {
        throw new Error('Identidade da Liat retornou conteúdo vazio.');
      }

      console.log('[LIAT CONTEXT] Identidade carregada.');

      // Carregar personalidade
      const personalityResult = await McpClient.callTool('get_personality', {});
      if (!personalityResult.ok) {
        throw new Error(`Falha ao carregar personalidade: ${personalityResult.error}`);
      }
      const personality = this.extractTextFromMcpResult(personalityResult.result);

      if (!personality || personality.trim().length === 0) {
        throw new Error('Personalidade da Liat retornou conteúdo vazio.');
      }

      console.log(`[LIAT CONTEXT] Personalidade carregada: ${personality.length} caracteres.`);

      // Carregar instruções
      const instructionsResult = await McpClient.callTool('get_instructions', {});
      if (!instructionsResult.ok) {
        throw new Error(`Falha ao carregar instruções: ${instructionsResult.error}`);
      }
      const instructions = this.extractTextFromMcpResult(instructionsResult.result);

      if (!instructions || instructions.trim().length === 0) {
        throw new Error('Instruções da Liat retornou conteúdo vazio.');
      }

      console.log(`[LIAT CONTEXT] Instruções carregadas: ${instructions.length} caracteres.`);

      // Consolidar contexto
      this.context = {
        identity: identity.trim(),
        personality: personality.trim(),
        instructions: instructions.trim(),
        loadedAt: new Date().toISOString(),
      };
      this.loaded = true;

      console.log('[LIAT CONTEXT] Contexto consolidado.');

      return this.context;
    } finally {
      this.loading = false;
    }
  }

  getContext() {
    if (!this.loaded || !this.context) {
      throw new Error('Contexto da Liat não foi carregado. Aguarde a inicialização do servidor.');
    }
    return this.context;
  }

  isLoaded() {
    return this.loaded;
  }

  async reload() {
    this.loaded = false;
    this.context = null;
    return await this.loadContext();
  }

  extractTextFromMcpResult(result) {
    if (!result) return '';

    if (Array.isArray(result.content)) {
      return result.content
        .map((c) => (c.text || c.content || c.value || ''))
        .join('\n');
    }

    if (typeof result.content === 'string') {
      return result.content;
    }

    if (result.content?.text) {
      return result.content.text;
    }

    return String(result.content || '');
  }
}

export const liatContextService = new LiatContextService();
