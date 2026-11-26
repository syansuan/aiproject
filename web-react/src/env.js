// 密钥来源：根目录 .env（vite.config.js 里 envDir 指过去了）。
// 注意：Key 依然会下发到浏览器，F12 可见 —— 本地练习可以，不能这样上线。
// 正式做法是加一层后端转发，Key 只留服务端（和根目录原生版的已知局限一样）。
// 路由化之后 ChatPage 和 KbPage 都要用它，所以抽成独立模块，一处定义两处导入。
const API_KEY = import.meta.env.VITE_ZHIPU_API_KEY ?? import.meta.env.ZHIPU_API_KEY ?? '';

export default API_KEY;
