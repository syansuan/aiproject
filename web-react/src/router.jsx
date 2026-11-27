import { createBrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import ChatPage from './pages/ChatPage.jsx';
import KbPage from './pages/KbPage.jsx';
import EvalPage from './pages/EvalPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

// 路由表：URL 是可分享、可回退的状态源 —— 刷新 /kb 直达知识库页，
// 这就是「路由切换」比「useState 切换视图」本质的差别。
const router = createBrowserRouter([
  {
    path: '/',
    element: <App />, // 布局路由：只负责导航条 + <Outlet/> 出口
    children: [
      // index: true = 索引路由：父路由的默认子页，URL 是 "/" 时命中
      { index: true, element: <ChatPage /> },
      { path: 'kb', element: <KbPage /> },
      { path: 'eval', element: <EvalPage /> },
      // '*' 兜底：以上都不匹配时渲染 404，明确告知地址错误（而不是悄悄跳走）
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export default router;
