import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { chatService } from '../services/chat.service';

export default function ChatPage() {
  const navigate = useNavigate();
  const [label, setLabel] = useState('Copiar link');
  const [ariaLabel, setAriaLabel] = useState(null);
  const [conversationId, setConversationId] = useState(localStorage.getItem('liat_conversation_id') || null);
  const [message, setMessage] = useState('');
  const [conversation, setConversation] = useState([]);
  const conversationRef = useRef(null);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    conversationRef.current?.scrollTo({ top: conversationRef.current.scrollHeight });
  }, [conversation]);

  async function handleSend(e) {
    e.preventDefault();
    const value = message.trim();
    if (!value) return;

    const newMessages = [...conversation, { text: value, who: 'you' }];
    setConversation(newMessages);
    setMessage('');
    setTyping(true);

    try {
      const resp = await chatService.sendMessage(value, conversationId);
      const newMessages2 = [...newMessages, { text: resp.reply || 'Sem resposta', who: 'liat' }];
      setConversation(newMessages2);
      if (resp.conversationId) {
        setConversationId(resp.conversationId);
        localStorage.setItem('liat_conversation_id', resp.conversationId);
      }
    } catch (err) {
      setConversation([...newMessages, { text: 'Desculpe, não consegui responder no momento. Tente novamente. 🤍', who: 'liat' }]);
      console.error(err);
    } finally {
      setTyping(false);
    }
  }

  async function limparChat() {
    setConversation([]);
    conversationId = null;
    localStorage.removeItem('liat_conversation_id');
    setConversationId(null);
    try {
      await chatService.clearConversation(conversationId);
    } catch (err) {
      console.error(err);
    }
  }

  const samplePrompts = [
    "Me dê um look inpirador 👀✨",
    "Vamos falar de branding, styling ou uma fofoca? 😂🐇",
    "🐇 Informações Importantes!",
  ];

  return (
    <div className="page">
      <div className="backdrop"></div>
      <header>
        <div className="brand">Liat<span className="heart">♡</span></div>
        <div className="top-note">um espaço para conversar</div>
      </header>
      <main className="main-layout">
        <aside className="icebreakers" aria-label="Quebra-gelos">
          <div className="signature signature-left">Liat<span className="heart">♡</span></div>
          <div className="ice-title">Quebra-gelos</div>
          <p className="ice-subtitle">Se não souber por onde começar…</p>
          <div className="prompts" id="prompts">
            {samplePrompts.map((msg, i) => (
              <button key={i} className="prompt" data-message={msg} onClick={() => setMessage(msg)}>
                {msg}
              </button>
            ))}
          </div>
        </aside>
        <section className="chat-area" aria-label="Conversa com Liat">
          <div className="chat-panel">
            <div className="welcome">
              <div className="avatar" aria-hidden="true" />
              <div className="welcome-card">
                <h1>Oi! Eu sou a Liat. ♡</h1>
                <p>Pode me contar o que você quer conversar hoje?<br />Estou aqui pra falar sobre o que você quiser. ✨</p>
              </div>
            </div>
            <div className="conversation" id="conversation" ref={conversationRef} aria-live="polite">
              {conversation.map((b, i) => (
                <div key={i} className={`bubble ${b.who}`}>
                  {b.text}
                </div>
              ))}
              {typing && (
                <div className="bubble" id="typing">
                  Liat está digitando…
                </div>
              )}
            </div>
            <form className="composer" id="form" onSubmit={handleSend}>
              <input id="message" autocomplete="off" placeholder="Digite sua mensagem..." aria-label="Digite sua mensagem" value={message} onChange={(e) => setMessage(e.target.value)} />
              <button className="btn-limpar-chat" id="btnLimparChat" aria-label="Limpar conversa" onClick={(e) => { e.preventDefault(); limparChat(); }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 6v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z"/><path d="M8 6V4.6a2 2 0 0 1 1-1.95l.122-.065a1.2 1.2 0 0 1 1.485.222L15 6.6a2 2 0 0 1 1.328.92L17 8a2 2 0 0 1 2 2v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4.934a1 1 0 0 1 .949.276l.106.012a1 1 0 0 1 .864 1.055L10 9a1 1 0 0 1 1-.18l2 2z"/></svg>
              </button>
              <button className="send" type="submit" aria-label="Enviar">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
              </button>
            </form>
          </div>
        </section>
      </main>
      <footer>
        <span className="footer">liat · um cantinho nosso</span>
        <a className="footer btn-voltar" href="/" onClick={(e) => { e.preventDefault(); navigate('/'); }}>Voltar ao início ↗</a>
      </footer>
    </div>
  );
}
