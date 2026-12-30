import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { chatService } from '../services/chat.service';
import '../styles/chat.css';

const ICEBREAKER_PROMPTS = [
  { text: 'Me dê um look inpirador 👀✨', message: 'Me dê um look inpirador 👀✨' },
];

function parseMarkdown(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br>');
}

export default function ChatPage() {
  const navigate = useNavigate();
  const [conversationId, setConversationId] = useState(
    () => localStorage.getItem('liat_conversation_id') || null
  );
  const [message, setMessage] = useState('');
  const [conversation, setConversation] = useState([]);
  const [typing, setTyping] = useState(false);
  const conversationRef = useRef(null);

  useEffect(() => {
    const el = conversationRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [conversation, typing]);

  useEffect(() => {
    const prevBg = document.body.style.background;
    const prevColor = document.body.style.color;
    const prevBodyOverflowY = document.body.style.overflowY;
    const prevHtmlOverflowY = document.documentElement.style.overflowY;
    document.body.style.background = '#211913';
    document.body.style.color = '#fff4eb';
    document.body.style.overflowY = 'hidden';
    document.documentElement.style.overflowY = 'hidden';
    return () => {
      document.body.style.background = prevBg;
      document.body.style.color = prevColor;
      document.body.style.overflowY = prevBodyOverflowY;
      document.documentElement.style.overflowY = prevHtmlOverflowY;
    };
  }, []);

  async function handleSend(e) {
    e.preventDefault();
    const value = message.trim();
    if (!value || typing) return;

    const next = [...conversation, { text: value, who: 'you' }];
    setConversation(next);
    setMessage('');
    setTyping(true);

    try {
      const resp = await chatService.sendMessage(value, conversationId);
      setConversation((prev) => [...prev, { text: resp.reply || 'Sem resposta', who: 'liat' }]);
      if (resp.conversationId) {
        setConversationId(resp.conversationId);
        localStorage.setItem('liat_conversation_id', resp.conversationId);
      }
    } catch (err) {
      console.error(err);
      setConversation((prev) => [
        ...prev,
        { text: 'Desculpe, não consegui responder no momento. Tente novamente. 🤍', who: 'liat' },
      ]);
    } finally {
      setTyping(false);
    }
  }

  async function limparChat() {
    const currentId = conversationId;
    setConversation([]);
    setConversationId(null);
    localStorage.removeItem('liat_conversation_id');
    try {
      await chatService.clearConversation(currentId);
    } catch (err) {
      console.error(err);
    }
  }

  function handlePromptClick(promptMessage) {
    if (typing) return;
    sendMessage(promptMessage);
  }

  function sendMessage(value) {
    const trimmed = value.trim();
    if (!trimmed || typing) return;

    const next = [...conversation, { text: trimmed, who: 'you' }];
    setConversation(next);
    setMessage('');
    setTyping(true);

    chatService.sendMessage(trimmed, conversationId)
      .then((resp) => {
        setConversation((prev) => [...prev, { text: resp.reply || 'Sem resposta', who: 'liat' }]);
        if (resp.conversationId) {
          setConversationId(resp.conversationId);
          localStorage.setItem('liat_conversation_id', resp.conversationId);
        }
      })
      .catch((err) => {
        console.error(err);
        setConversation((prev) => [
          ...prev,
          { text: 'Desculpe, não consegui responder no momento. Tente novamente. 🤍', who: 'liat' },
        ]);
      })
      .finally(() => {
        setTyping(false);
      });
  }

  return (
    <div className="chat-page">
      <div className="backdrop"></div>
      <div className="page">
        <header>
          <div className="brand">Liat<span className="heart">♡</span></div>
          <div className="top-note">um espaço para conversar</div>
        </header>
        <main className="main-layout">
          <aside className="icebreakers" aria-label="Quebra-gelos">
            <div className="signature signature-left">Liat<span>♡</span></div>
            <div className="ice-title">Quebra-gelos</div>
            <p className="ice-subtitle">Se não souber por onde começar…</p>
            <div className="video-thumbnail" aria-label="Vídeo da Liat">
              <p className="video-label">Vídeo da Liat</p>
            <iframe
              width="100%"
              height="100%"
              src="https://www.youtube.com/embed/NP7uIrj6mY4?autoplay=1&loop=1"
              title="Vídeo da Liat"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              loading="eager"
            />
          </div>
          <div className="prompts" id="prompts">
              {ICEBREAKER_PROMPTS.map((p) => (
                <button
                  key={p.text}
                  className="prompt"
                  type="button"
                  data-message={p.message}
                  onClick={() => handlePromptClick(p.message)}
                >
                  {p.text}
                </button>
              ))}
            </div>
          </aside>
          <section className="chat-area" aria-label="Conversa com Liat">
            <div className="chat-panel">
              <div className="welcome">
                <div className="avatar" aria-hidden="true"></div>
                <div className="welcome-card">
                  <h1>Oi! Eu sou a Liat. ♡ 🐇</h1>
                </div>
              </div>
              <div className="conversation" id="conversation" ref={conversationRef} aria-live="polite">
                {conversation.map((b, i) => (
                  <div key={i} className={`message-row ${b.who}`}>
                    {b.who === 'liat' && (
                      <div className="avatar bubble-avatar" aria-hidden="true"></div>
                    )}
                    <div className={`bubble ${b.who}`} dangerouslySetInnerHTML={{ __html: parseMarkdown(b.text) }} />
                  </div>
                ))}
                {typing && (
                  <div className="message-row liat">
                    <div className="avatar bubble-avatar" aria-hidden="true"></div>
                    <div className="bubble" id="typing">Liat está digitando…</div>
                  </div>
                )}
              </div>
              <form className="composer" id="form" onSubmit={handleSend}>
                <input
                  id="message"
                  autoComplete="off"
                  placeholder="Digite sua mensagem..."
                  aria-label="Digite sua mensagem"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <button className="send" type="submit" aria-label="Enviar">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m22 2-7 20-4-9-9-4Z"/>
                    <path d="M22 2 11 13"/>
                  </svg>
                </button>
                <button className="btn-limpar-composer" type="button" aria-label="Limpar conversa" onClick={limparChat}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                  </svg>
                </button>
              </form>
            </div>
          </section>
        </main>
        <footer>
          <span className="footer">liat · um cantinho nosso</span>
          <a href="/" className="footer btn-voltar" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Voltar ao início ↗</a>
        </footer>
      </div>
    </div>
  );
}