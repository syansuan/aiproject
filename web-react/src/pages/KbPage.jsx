import { useChatStream } from '../hooks/useChatStream.js';
import API_KEY from '../env.js';
import { useEffect, useRef, useState } from 'react';

export default function KbPage() {
  const { messages, status, isStreaming, send, stop, clear } = useChatStream({ apiKey: API_KEY });
  const [draft, setDraft] = useState('');

  const bottomRef = useRef(null);

  // 每次 messages 变化后滚到底部（流式时也会持续跟着走）
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  function handleSend() {
    if (isStreaming) return;
    send(draft, true); // 第二个参数 true = 知识库模式：走 /api/ask，回答带 sources 来源
    setDraft('');
  }
  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSend();
  }
  return (
    <main className="chat">
      {messages.length === 0 && (
        <div className="empty">
          <p>问点什么吧。</p>
          <p className="hint">Ctrl / Cmd + Enter 发送</p>
        </div>
      )}

      {/* React 默认把文本当纯文本渲染（不解析 HTML），
          所以这里不需要像原生版那样刻意用 textContent 来防 XSS —— 但要知道是谁在替你防 */}
      {messages.map((m) => (
        <div key={m.id} className={`msg ${m.role}`}>
          <div className="who">{m.role === 'user' ? '你' : 'AI'}</div>
          <div className="content">
            <div className="text">{m.text || (m.role === 'assistant' ? '…' : '')}</div>
            <div className="source">
              {m?.sources?.map((source) => (
                <div key={source.id} className="source">
                  <span>{source.id}</span>
                  <span>{source.source}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
      <div ref={bottomRef} />

      <footer className="composer">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入问题，Ctrl / Cmd + Enter 发送"
          rows={3}
          disabled={isStreaming}
        />
        <div className="actions">
          <span className={`status ${status.startsWith('出错') ? 'err' : ''}`}>{status}</span>
          <button onClick={stop} disabled={!isStreaming}>
            停止
          </button>
          <button className="primary" onClick={handleSend} disabled={isStreaming || !draft.trim()}>
            发送
          </button>
          <button className="ghost" onClick={clear} disabled={isStreaming}>
            清空
          </button>
        </div>
      </footer>
    </main>
  );
}
