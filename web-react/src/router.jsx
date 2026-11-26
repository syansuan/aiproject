import { createBrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import ChatPage from './pages/ChatPage.jsx';
import KbPage from './pages/KbPage.jsx';
import EvalPage from './pages/EvalPage.jsx';

// 路由表：URL 是可分享、可回退的状态源 —— 刷新 /kb 直达知识库页，
// 这就是「路由切换」比「useState 切换视图」本质的差别。
const router = createBrowserRouter([
  {
    path: '/',
    element: <App />, // 布局路由：只负责导航条 + <Outlet/> 出口
    children: [
      // TODO（她）：为什么首页用 index: true 而不是 path: 'chat'？
      // 想清楚再查资料，答出来说明你懂「索引路由」。
      { index: true, element: <ChatPage /> },
      { path: 'kb', element: <KbPage /> },
      { path: 'eval', element: <EvalPage /> },
      { path: '*', element: <ChatPage /> },
      // TODO（她）：再加一条 path: '*' 的兜底路由，渲染一个 404 页 —— 试试直接访问一个不存在的路径会发生什么
    ],
  },
]);

export default router;
