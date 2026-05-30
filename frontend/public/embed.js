/**
 * ChatSaaS Embeddable Widget
 * Usage: <script src="https://yourdomain.com/embed.js" data-bot-id="bot_xxx" defer></script>
 */
(function () {
  const script = document.currentScript || document.querySelector('script[data-bot-id]');
  if (!script) return;

  const BOT_ID = script.getAttribute('data-bot-id');
  const PRIMARY_COLOR = script.getAttribute('data-primary-color') || '#6366f1';
  const API_URL = script.src.replace('/embed.js', '');

  if (!BOT_ID) { console.warn('[ChatSaaS] data-bot-id is required'); return; }

  // Generate session ID
  const SESSION_ID = 'sess_' + Math.random().toString(36).slice(2, 11);
  let isOpen = false;
  let config = { name: 'Assistant', greetingMessage: 'Hi! How can I help you today? 👋', primaryColor: PRIMARY_COLOR, placeholder: 'Type a message...' };

  // Fetch bot config
  fetch(`${API_URL}/api/chat/${BOT_ID}/config`)
    .then(r => r.json())
    .then(d => { config = { ...config, ...d }; updateHeader(); addBotMessage(config.greetingMessage); })
    .catch(() => { addBotMessage(config.greetingMessage); });

  // ─── Styles ────────────────────────────────────────────────────────────────
  const style = document.createElement('style');
  style.textContent = `
    #chatsaas-widget { position: fixed; bottom: 24px; right: 24px; z-index: 999999; font-family: -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif; }
    #chatsaas-bubble { width: 52px; height: 52px; border-radius: 50%; background: ${PRIMARY_COLOR}; display: flex; align-items: center; justify-content: center; cursor: pointer; box-shadow: 0 4px 20px rgba(0,0,0,.25); transition: transform .2s; border: none; }
    #chatsaas-bubble:hover { transform: scale(1.08); }
    #chatsaas-bubble svg { width: 24px; height: 24px; }
    #chatsaas-panel { display: none; position: absolute; bottom: 66px; right: 0; width: 340px; background: #fff; border-radius: 16px; box-shadow: 0 8px 40px rgba(0,0,0,.18); overflow: hidden; flex-direction: column; height: 480px; }
    #chatsaas-panel.open { display: flex; }
    #chatsaas-header { padding: 14px 16px; display: flex; align-items: center; gap: 10px; }
    #chatsaas-header-avatar { width: 36px; height: 36px; border-radius: 50%; background: rgba(255,255,255,.2); display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
    #chatsaas-header-name { font-size: 14px; font-weight: 600; color: #fff; }
    #chatsaas-header-status { font-size: 11px; color: rgba(255,255,255,.75); }
    #chatsaas-close { margin-left: auto; background: none; border: none; cursor: pointer; color: rgba(255,255,255,.8); padding: 4px; }
    #chatsaas-messages { flex: 1; overflow-y: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; }
    #chatsaas-messages::-webkit-scrollbar { width: 3px; }
    #chatsaas-messages::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 2px; }
    .cs-msg { max-width: 80%; padding: 9px 12px; border-radius: 14px; font-size: 13px; line-height: 1.5; animation: csSlide .2s ease; }
    @keyframes csSlide { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
    .cs-msg-bot { background: #f3f4f6; color: #1f2937; align-self: flex-start; border-bottom-left-radius: 4px; }
    .cs-msg-user { color: #fff; align-self: flex-end; border-bottom-right-radius: 4px; background: ${PRIMARY_COLOR}; }
    .cs-typing { align-self: flex-start; background: #f3f4f6; border-radius: 14px; border-bottom-left-radius: 4px; padding: 10px 14px; display: flex; gap: 4px; }
    .cs-dot { width: 7px; height: 7px; border-radius: 50%; background: #9ca3af; animation: csBounce 1.4s infinite; }
    .cs-dot:nth-child(2) { animation-delay: .2s; }
    .cs-dot:nth-child(3) { animation-delay: .4s; }
    @keyframes csBounce { 0%,80%,100%{transform:scale(0.6);opacity:.5} 40%{transform:scale(1);opacity:1} }
    #chatsaas-input-area { border-top: 1px solid #f3f4f6; padding: 10px 12px; display: flex; align-items: center; gap: 8px; }
    #chatsaas-input { flex: 1; border: none; outline: none; font-size: 13px; color: #1f2937; font-family: inherit; background: transparent; }
    #chatsaas-send { width: 34px; height: 34px; border-radius: 50%; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; background: ${PRIMARY_COLOR}; transition: opacity .15s; }
    #chatsaas-send:hover { opacity: .85; }
    #chatsaas-send svg { width: 16px; height: 16px; }
  `;
  document.head.appendChild(style);

  // ─── HTML ──────────────────────────────────────────────────────────────────
  const widget = document.createElement('div');
  widget.id = 'chatsaas-widget';
  widget.innerHTML = `
    <div id="chatsaas-panel">
      <div id="chatsaas-header" style="background:${PRIMARY_COLOR}">
        <div id="chatsaas-header-avatar">🤖</div>
        <div>
          <div id="chatsaas-header-name">Assistant</div>
          <div id="chatsaas-header-status">● Online</div>
        </div>
        <button id="chatsaas-close" aria-label="Close chat">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" width="18" height="18"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div id="chatsaas-messages"></div>
      <div id="chatsaas-input-area">
        <input id="chatsaas-input" placeholder="Type a message..." autocomplete="off" />
        <button id="chatsaas-send" aria-label="Send">
          <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        </button>
      </div>
    </div>
    <button id="chatsaas-bubble" aria-label="Open chat">
      <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
      </svg>
    </button>
  `;
  document.body.appendChild(widget);

  // ─── Logic ─────────────────────────────────────────────────────────────────
  const panel = document.getElementById('chatsaas-panel');
  const bubble = document.getElementById('chatsaas-bubble');
  const messagesEl = document.getElementById('chatsaas-messages');
  const inputEl = document.getElementById('chatsaas-input');

  function updateHeader() {
    document.getElementById('chatsaas-header-name').textContent = config.name || 'Assistant';
    document.getElementById('chatsaas-header').style.background = config.primaryColor || PRIMARY_COLOR;
    document.getElementById('chatsaas-bubble').style.background = config.primaryColor || PRIMARY_COLOR;
    inputEl.placeholder = config.placeholder || 'Type a message...';
  }

  function addBotMessage(text) {
    const el = document.createElement('div');
    el.className = 'cs-msg cs-msg-bot';
    el.textContent = text;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = 9999;
  }

  function addUserMessage(text) {
    const el = document.createElement('div');
    el.className = 'cs-msg cs-msg-user';
    el.textContent = text;
    messagesEl.appendChild(el);
    messagesEl.scrollTop = 9999;
  }

  function showTyping() {
    const el = document.createElement('div');
    el.className = 'cs-typing'; el.id = 'cs-typing';
    el.innerHTML = '<div class="cs-dot"></div><div class="cs-dot"></div><div class="cs-dot"></div>';
    messagesEl.appendChild(el);
    messagesEl.scrollTop = 9999;
  }

  function removeTyping() {
    const el = document.getElementById('cs-typing');
    if (el) el.remove();
  }

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text) return;
    inputEl.value = '';
    addUserMessage(text);
    showTyping();

    try {
      const res = await fetch(`${API_URL}/api/chat/${BOT_ID}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, sessionId: SESSION_ID }),
      });
      const data = await res.json();
      removeTyping();
      addBotMessage(data.response || 'Sorry, something went wrong.');
    } catch {
      removeTyping();
      addBotMessage('Sorry, I am having trouble connecting. Please try again later.');
    }
  }

  bubble.addEventListener('click', () => {
    isOpen = !isOpen;
    panel.classList.toggle('open', isOpen);
    if (isOpen) inputEl.focus();
  });

  document.getElementById('chatsaas-close').addEventListener('click', () => {
    isOpen = false; panel.classList.remove('open');
  });

  document.getElementById('chatsaas-send').addEventListener('click', sendMessage);

  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
})();
