import { useEffect, useRef, useState } from 'react';

const PORTRAIT_SRC = "data:image/webp;base64,UklGRi6pAQBXRUJQVlA4WAoAAAAgAAAAZwYAewYASUNDUMgBAAAAAAHIAAAAAAQwAABtbnRyUkdCIFhZWiAH4AABAAEAAAAAAABhY3NwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlkZXNjAAAA8AAAACRyWFlaAAABFAAAABRnWFlaAAABKAAAABRiWFlaAAABPAAAABR3dHB0AAABUAAAABRyVFJDAAABZAAAAChnVFJDAAABZAAAAChiVFJDAAABZAAAAChiVFJDAAABZAAAAChjcHJ0AAABjAAAADxtbHVjAAAAAAAAAAEAAAAMZW5VUwAAAAgAAAAcAHMAUgBHAEJYWVogAAAAAAAAb6IAADj1AAADkFhZWiAAAAAAAACSgAAAPhAAAts9YWVogAAAAAAAA9tYAAQAAAADTLXBhcmEAAAAAAAQAAAACZmYAAPKnAAANWQAAE9AAAApbAAAAAAAAAABtbHVjAAAAAAAAAAEAAAAMZW5VUwAAACAAAAAcAEcAbwBvAGcAbABlACAASQBuAGMALgAgADIAMAAxADZWUDggQKcBALChDp0BKmgGfAY+bTaWSCQvLK2lkopR4A2JaW5y066H/tf0vLSt9CFrbDbgl54tW3bbvHDf/4fHP19zTuif3/eVb41Abwh+Z/9Z/1nT4/7XpK/t//S6M/UVh/oR/9Upac1dvDf0L/20o9aXsHTD7/MwPkA3vDaMP/X///+16yfoH+x/+/+l3x/2v/1/wv+R+7HyJ/9v3Z6WfZ//b98fXj+yf6L/5/1fbZ/4f/7/2eu/7V/y////xf/v3kv2z/i+rd/z5zXY//r09fov/P5kH/vrt99+kn//euJ9y6Ij/+9Sv59/9iKzmQ6Pxj3DxswOkjwtvwuJjjseBGdr5VBSivlaxrBaijfiiWMx/RbeM7/9PddC0KmzmS+/bykL12pyTrOiFsdJXh///jldaOFrAHY61uniIP5qMb3mu0tV3wq/7n54143LsHRl53aNFJ+d6vCFz7tO7sZZM3rVtEeQRU72G+pY2E6f/+vE/t55x+1ihyXV2eGkeCkpmFsc60Yd65pLwJAJc6lZEuycbXe2fRS2qcPXgTKlSdAIxag4Ayfm9rsANLt2u8D/g22WQlhuB8Dr63qfLVFEduJXKJIVnzUor44EZ2xI1Y3x49201jIwTZeolxh0IK+VrHZh/hbGNNX9rTu/sHHkmNkX5zjvmfyQOvlHysNT2J2I00iz1jfFP+pWnDNBRkVuA2XfdM28UU7gHz5f/9W/z6v//T+g0yHTw4H1Kcth7kkthyWHMNeC6YOEhXGKRH8NKzGMXYDy2tYwNgkxa8yRZnQV/njVGiXXyVwW6oRpYITmOhOh8reDODY8gEFo5heMITiBCrcbzT36deo8Q6dMtsx/ttuGRzKIeiDpxrdiUBW2TWokSB5m/co0qXvjpJhSZWsiZ2gpbjqzVAdJMDpJgdJMDY1HoKZo7lMDpJi66DmDB5LFRMhBRB3DyITW9TVYvwLQ1cFN/ZBOHnyGdmmSipZdK1qU8iMFwp/q7cufUyBeLxrhC8lNftWk3EQMTvTVmv/7MTcL02sWwZNVeZXy2ha642/NutGRNnyMXiEB8uhOaMXmr1BP7Si19bhgmKXQzrq955/ck6YfbYo5PBAEE4SwSkEbzanFoRSg6B0d9Od+cAX2OTJcXjFgbxwP0wnRn4M2l2F7hb25uehzwfNPgFM7tKCkR2Jo3sboIsr1S3fwdEDoFntPIAMI1JstDNlXyB542StY3x0jNr8dsXm8FfKxkAe9sd4fdTJwWVxG51z3Y5HVOBU3y7XgQ/8yOgAeNNODVvf/PESh1ek";

function Navbar() {
  return (
    <header className="shell nav">
      <a className="brand" href="#inicio" aria-label="Liat, início">
        <span className="brand-mark">L</span>
        liat<span style={{ color: '#7456d8' }}>.</span>
      </a>
      <nav className="nav-links" aria-label="Navegação principal">
        <a href="#proposta">A proposta</a>
        <a href="#arquitetura">Como funciona</a>
        <a href="#conectar">Conectar</a>
      </nav>
      <a className="nav-cta" href="/chat">
        Experimentar MCP <span aria-hidden="true">↗</span>
      </a>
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
          <span>Knowledge layer<small>Contexto recuperável</small></span>
        </div>
        <div className="float-tag tag-two">
          <span className="tag-dot"></span>
          <span>Model Context Protocol<small>Ferramentas conectadas</small></span>
        </div>
        <div className="float-tag tag-three">
          <span className="tag-dot"></span>
          <span>RAG + LangChain<small>Uma arquitetura em estudo</small></span>
        </div>
      </div>
    </section>
  );
}

const cards = [
  { number: "01 / LANGCHAIN", title: "Orquestração", text: "Estudar como organizar componentes, modelos, retrievers e ferramentas em fluxos reutilizáveis, mantendo responsabilidades bem definidas." },
  { number: "02 / RAG", title: "Conhecimento contextual", text: "Explorar ingestão, fragmentação, embeddings e recuperação semântica para encontrar trechos relevantes antes de produzir uma resposta." },
  { number: "03 / MCP", title: "Uma interface comum", text: "Expor recursos e ferramentas por meio do Model Context Protocol, permitindo que clientes compatíveis descubram e utilizem essas capacidades." },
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
          <a className="button button-quiet" style={{ color: 'white', borderColor: '#ffffff40', position: 'relative', zIndex: 1 }} href="#conectar">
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
