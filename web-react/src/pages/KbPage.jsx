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

  // 先放个占位保证应用能跑 —— 你的任务是把这一行换成完整的页面
  return (
    <main className="chat">
      <div className="empty">
        <p>TODO：把 ChatPage 搬过来改造成知识库模式（见上方注释）</p>
      </div>
    </main>
  );
}
