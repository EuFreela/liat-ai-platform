import { useEffect, useRef, useState } from 'react';

const PORTRAIT_SRC = "/lia-principal.webp";

function Navbar() {
  return (
    <header className="shell nav">
      <a className="brand" href="#inicio" aria-label="Liat, início">
        liat<span style={{ color: '#7456d8' }}>.</span>
      </a>
      <nav className="nav-links" aria-label="Navegação principal">
        <a href="#proposta">A proposta</a>
        <a href="#arquitetura">Como funciona</a>
        <a href="#conectar">Conectar</a>
      </nav>
      <div className="nav-actions">
        <a className="nav-cta" href="#conectar">
          Experimentar MCP <span aria-hidden="true">↗</span>
        </a>
        <a className="nav-github" href="https://github.com/EuFreela/liat-ai-platform" target="_blank" rel="noopener noreferrer" aria-label="Repositório no GitHub">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.482 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd"/>
          </svg>
        </a>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="shell hero" id="inicio">
      <div className="hero-content">
        <div className="eyebrow">Um experimento em IA aplicada</div>
        <h1>
          Conhecimento<br />
          que conversa.<br />
          <em>Isso é Liat.</em>
        </h1>
        <p className="hero-copy">
          Uma experiência prática para explorar como agentes de IA podem acessar
          conhecimento e ferramentas externas por meio do Model Context Protocol.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href="#conectar">
            Conectar ao MCP <span className="arrow">↗</span>
          </a>
          <a className="button button-quiet" href="#proposta">
            Conhecer a proposta <span className="arrow">↓</span>
          </a>
        </div>
        <p className="hero-note">Pesquisa · experimentação · aprendizado contínuo</p>
      </div>
      <div className="hero-visual" aria-label="Retrato da Liat">
        <div className="orbit"></div>
        <div className="orbit orbit-two"></div>
        <div className="portrait-wrap">
          <img className="portrait" src={PORTRAIT_SRC} alt="Retrato da Liat" />
        </div>
        <div className="float-tag tag-one">
          <span className="tag-dot"></span>
          <span>
            Knowledge layer<small>Contexto recuperável</small>
          </span>
        </div>
        <div className="float-tag tag-two">
          <span className="tag-dot"></span>
          <span>
            Model Context Protocol<small>Ferramentas conectadas</small>
          </span>
        </div>
        <div className="float-tag tag-three">
          <span className="tag-dot"></span>
          <span>
            RAG + LangChain<small>Uma arquitetura em estudo</small>
          </span>
        </div>
      </div>
    </section>
  );
}

const cards = [
  {
    number: "01 / LANGCHAIN",
    title: "Orquestração",
    text: "Estudar como organizar componentes, modelos, retrievers e ferramentas em fluxos reutilizáveis, mantendo responsabilidades bem definidas.",
  },
  {
    number: "02 / RAG",
    title: "Conhecimento contextual",
    text: "Explorar ingestão, fragmentação, embeddings e recuperação semântica para encontrar trechos relevantes antes de produzir uma resposta.",
  },
  {
    number: "03 / MCP",
    title: "Uma interface comum",
    text: "Expor recursos e ferramentas por meio do Model Context Protocol, permitindo que clientes compatíveis descubram e utilizem essas capacidades.",
  },
];

function Proposta() {
  return (
    <section className="section" id="proposta">
      <div className="shell">
        <div className="section-head reveal">
          <div>
            <div className="kicker">01 — A proposta</div>
            <h2>Aprender construindo.<br />Conectar para explorar.</h2>
          </div>
          <p className="section-intro">
            O Liat MCP nasce como uma proposta de estudo e experimentação:
            investigar, na prática, como construir um servidor MCP usando
            LangChain e RAG para aproximar modelos de linguagem de uma base de
            conhecimento e de ferramentas especializadas.
          </p>
        </div>
        <div className="cards">
          {cards.map((c, i) => (
            <article key={i} className="card reveal">
              <span className="card-number">{c.number}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const steps = [
  { no: "ETAPA 01", title: "Preparar os dados", text: "Documentos e conteúdos são carregados, divididos em trechos e preparados para indexação." },
  { no: "ETAPA 02", title: "Recuperar contexto", text: "Embeddings e busca vetorial ajudam a localizar informações relevantes para cada consulta." },
  { no: "ETAPA 03", title: "Orquestrar com LangChain", text: "O fluxo combina recuperação, modelo de linguagem e ferramentas de domínio." },
  { no: "ETAPA 04", title: "Disponibilizar via MCP", text: "O servidor expõe capacidades para que clientes compatíveis possam descobri-las e chamá-las." },
];

function Arquitetura() {
  return (
    <section className="section" id="arquitetura">
      <div className="shell">
        <div className="section-head reveal">
          <div>
            <div className="kicker">02 — Da ideia à experiência</div>
            <h2>Como as peças<br />se conectam.</h2>
          </div>
          <p className="section-intro">
            A proposta é estudar o caminho completo, da preparação do
            conhecimento até o consumo por um cliente MCP. O protocolo não
            substitui o RAG: ele oferece uma forma padronizada de disponibilizar
            ferramentas e recursos ao cliente.
          </p>
        </div>
        <div className="flow reveal">
          {steps.map((s, i) => (
            <article key={i} className="step">
              <span className="step-no">{s.no}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
        <div className="callout reveal">
          <div>
            <h3>Mais do que uma demonstração.</h3>
            <p>
              Um laboratório aberto para observar conceitos de arquitetura,
              integração entre sistemas e aplicações práticas de IA — com espaço
              para testar, aprender e evoluir.
            </p>
          </div>
          <a
            className="button button-quiet"
            style={{ color: 'white', borderColor: '#ffffff40', position: 'relative', zIndex: 1 }}
            href="#conectar"
          >
            Ver endereço MCP <span className="arrow">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function Conectar() {
  const [label, setLabel] = useState('Copiar link');
  const [ariaLabel, setAriaLabel] = useState(null);

  const handleCopy = async () => {
    const endpoint = document.querySelector('#endpoint')?.textContent.trim() || 'https://liat-mcp.onrender.com/mcp';
    try {
      await navigator.clipboard.writeText(endpoint);
      setLabel('Copiado!');
      setAriaLabel('Endereço MCP copiado');
    } catch (error) {
      const field = document.createElement('textarea');
      field.value = endpoint;
      field.setAttribute('readonly', '');
      field.style.position = 'absolute';
      field.style.left = '-9999px';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      setLabel(copied ? 'Copiado!' : 'Selecione o endereço');
    }
    setTimeout(() => {
      setLabel('Copiar link');
      setAriaLabel(null);
    }, 2200);
  };

  return (
    <section className="endpoint" id="conectar">
      <div className="shell">
        <div className="endpoint-box reveal">
          <div>
            <div className="kicker">03 — Acesso experimental</div>
            <h2>Leve a Liat<br />para seu cliente MCP.</h2>
            <p>
              Copie o endereço do servidor e configure-o em um cliente compatível
              com o Model Context Protocol. A disponibilidade e o modo de conexão
              dependem dos recursos oferecidos pelo cliente utilizado.
            </p>
            <p className="mt-4 text-[#6d6870] text-xs leading-1.7">
              <strong className="text-[#29272c]">Autenticação:</strong> escolha
              "sem autenticação" — as informações são públicas para este MVP.
              Inicialmente não precisam de autentificação.
            </p>
            <div className="mt-6 flex items-center gap-[12px]">
              <a
                href="/liat-mcp7kb.png"
                download="liat-mcp7kb.png"
                className="flex items-center gap-[12px]"
              >
                <img
                  src="/liat-mcp7kb.png"
                  alt="Ícone MCP Liat"
                  className="w-[32px] h-[32px] rounded-full object-cover border border-[#d4d0ca] cursor-pointer"
                />
                <span className="text-[#6d6870] text-xs leading-1.7">
                  <strong className="text-[#29272c]">Ícone MCP:</strong> pode ser
                  usado onde for necessário, opcionalmente para ícones do MCP.
                </span>
              </a>
            </div>
          </div>
          <div className="copy-row">
            <code id="endpoint">https://liat-mcp.onrender.com/mcp</code>
            <button className="copy-btn" id="copyButton" type="button" onClick={handleCopy} aria-label={ariaLabel}>
              <span id="copyLabel">{label}</span> <span aria-hidden="true">↗</span>
            </button>

          </div>
          <div className="notice" role="note">
            <span className="notice-icon">i</span>
            <span>
              <strong>Experimento gratuito, apenas para testes.</strong> Este
              serviço é disponibilizado sem cobrança para fins de experimentação
              e aprendizado. Por se tratar de um ambiente experimental, pode
              ficar temporariamente indisponível, apresentar instabilidade ou
              ser interrompido sem aviso prévio. Não utilize para processos
              críticos ou dados sensíveis.
            </span>
          </div>
      </div>
      </div>
    </section>
  );
}


function Footer() {
  return (
    <footer className="shell footer">
      <span>
        <strong>liat-mcp.</strong> Um projeto mvp para uso de langchain, rag e nim.
      </span>
      <span>Feito para aprender, testar e evoluir.</span>
    </footer>
  );
}


export default function LandingPage() {
  useEffect(() => {
    const revealItems = document.querySelectorAll('.reveal');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if ('IntersectionObserver' in window && !prefersReduced) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -35px 0px' }
      );
      revealItems.forEach((item) => observer.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add('is-visible'));
    }
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Proposta />
        <Arquitetura />
        <Conectar />
      </main>
      <Footer />
    </>
  );
}