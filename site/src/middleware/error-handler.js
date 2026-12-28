export function errorHandler() {
  return (err, req, res, next) => {
    console.error('[Erro]', err.message);

    if (err.name === 'AbortError') {
      return res.status(504).json({
        error: 'tempo_esgotado',
        mensagem: 'A solicitação demorou demais para ser processada.',
      });
    }

    if (err.status === 401 || err.message?.includes('401')) {
      return res.status(401).json({
        error: 'nao_autorizado',
        mensagem: 'Credenciais inválidas.',
      });
    }

    res.status(500).json({
      error: 'erro_interno',
      mensagem: 'Erro interno do servidor.',
    });
  };
}
