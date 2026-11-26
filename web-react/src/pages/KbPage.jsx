import { useChatStream } from '../hooks/useChatStream.js';
import API_KEY from '../env.js';

// TODO（她）★ 今天的主任务：把 ChatPage 的结构搬过来，改造成知识库问答页。
//
// 改造三处：
//   1. send(draft, true) —— 第二个参数 true = 知识库模式（走 /api/ask，带来源）
//   2. 删掉「清空」以外的多余按钮按你喜好排，但保留「停止」（AbortController 真断连接那个）
//   3. 消息渲染里把 sources 列表加回来 —— ChatPage 搬家时我把 sources 渲染删了，
//      因为流式模式没有来源；知识库模式的回答带 { answer, sources }，
//      渲染代码在 git 里的旧 App.jsx 有：git show HEAD~1:web-react/src/App.jsx 可参考
//
// 思考题（做完口头回答，答出来说明你懂了）：
//   Q1. ChatPage 和 KbPage 各自调 useChatStream，它们的 messages 是共享还是各自独立？
//       —— 在 /chat 发一句话，切到 /kb 再切回来，聊天记录还在吗？为什么？
//   Q2. 从 /chat 切到 /kb 时，ChatPage 组件是「隐藏了」还是「卸载了」？
//       如果正在流式输出时切走，会发生什么？这和我们之前说的「卸载清理」TODO 有什么关系？

export default function KbPage() {
  const { messages, status, isStreaming, send, stop, clear } = useChatStream({ apiKey: API_KEY });

  function handleSend() {
    if (isStreaming) return;
    send(draft, false); // ← 与 KbPage 唯一的本质差别：第二个参数 false = 直连模型的流式模式
    setDraft('');
  }
  // 先放个占位保证应用能跑 —— 你的任务是把这一行换成完整的页面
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
            <div className="source"></div>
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
