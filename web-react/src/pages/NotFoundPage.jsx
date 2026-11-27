import { Link } from 'react-router-dom';

/** 404 兜底页：URL 不匹配任何路由时渲染，明确告知地址错了 */
export default function NotFoundPage() {
  return (
    <main className="chat" style={{ justifyContent: 'center', alignItems: 'center', display: 'flex' }}>
      <div className="empty">
        <p style={{ fontSize: 28, fontWeight: 700 }}>404</p>
        <p>这个地址不存在。</p>
        <p className="hint">
          <Link to="/">回到对话页</Link>
        </p>
      </div>
    </main>
  );
}
