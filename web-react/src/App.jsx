import { NavLink, Outlet } from 'react-router-dom';

// 1126 起 App 从「整个应用」变成「布局」：导航条 + 子路由出口。
// Outlet 是子路由的渲染出口 —— 访问 / 时 ChatPage 渲染在这里，
// 访问 /kb 时 KbPage 渲染在同一个位置，导航条不重绘。
// NavLink 会给当前匹配项自动加 active class，不用自己写「哪个被选中」的逻辑。
export default function App() {
  return (
    <div className="app">
      <header className="bar">
        <div>
          <h1>ai-journey</h1>
          <p className="sub">RAG 知识库问答 · 流式对话 · 评测看板</p>
        </div>
        <nav className="nav">
          <NavLink to="/" end>对话</NavLink>
          <NavLink to="/kb">知识库</NavLink>
          <NavLink to="/eval">评测</NavLink>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
