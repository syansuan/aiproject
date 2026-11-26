import React from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import router from './router.jsx';
import './styles.css';

// React 18 起用 createRoot 取代 ReactDOM.render：
// 它开启并发渲染，setState 的调用会被批量合并，不再同步刷 DOM。
// 这一点对「流式逐字输出」影响很大 —— 见 hooks/useChatStream.js 顶部的说明。
//
// 1126 路由化：App 不再直接 render，入口换成 RouterProvider。
// 路由表单独放在 router.jsx —— 路由配置是应用的「地图」，独立成文件好找。
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
