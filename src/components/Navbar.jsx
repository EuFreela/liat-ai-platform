import { Link, useLocation } from 'react-router-dom';

export function Navbar() {
  const location = useLocation();
  const isChat = location.pathname === '/chat';

  return (
    <header className="shell nav">
      <a className="brand" href="/" onClick={(e) => e.preventDefault()}>
        <span className="brand-mark">L</span>
        liat<span style={{ color: '#7456d8' }}>.</span>
      </a>
      <nav className="nav-links" aria-label="Navegação principal">
        <a href="#proposta" onClick={(e) => e.preventDefault()}>
          A proposta
        </a>
        <a href="#arquitetura" onClick={(e) => e.preventDefault()}>
          Como funciona
        </a>
        <a href="#conectar" onClick={(e) => e.preventDefault()}>
          Conectar
        </a>
      </nav>
      {!isChat && (
        <a className="nav-cta" href="/chat" onClick={(e) => e.preventDefault()}>
          Experimentar MCP <span aria-hidden="true">↗</span>
        </a>
      )}
    </header>
  );
}
