import { evalData } from '../data/evalData.js';

// TODO（她）★ 今天第二任务：把 evalData 渲染成一个评测看板。
//
// 数据形状（先 console.log(evalData) 看一眼再动手）：
//   evalData.meta.基线成绩  —— "v1（5题）：7/15。v2（15题）：18/45（40%）"
//   evalData.meta.历史      —— 数组，v0/v1/v2 三条演进记录
//   evalData.meta.hit判定规则 —— 三条判定规则文本
//   evalData.cases          —— 15 道题的数组，每道 { id, question, top3, scores, hit, note }
//
// 最低要求（先做到这个）：
//   1. 顶部显示基线成绩和 v0→v1→v2 演进（meta.历史）
//   2. 表格列出 15 道题：id / question / hit / note（hit=1 高亮显示）
//
// 进阶（做完最低要求再想）：
//   3. 每道题把 top3 和 scores 渲染出来（score 保留 4 位小数）
//   4. 数一下：45 个槽位里 hit=1 的有几个？用代码算，别手数 —— 跟 meta 里的 18/45 对得上吗？
//      对不上就说明快照和 meta 不同步了，这正是「数据有单一真源」的反面教材，想想要怎么改
//
// 思考题：这份数据现在是打包进前端的静态快照。它有什么问题？
// （提示：语料更新后这里会不会变成假数据？谁来同步？）

export default function EvalPage() {
  // 先放个占位保证应用能跑 —— 你的任务是把这一行换成评测看板
  return (
    <main className="chat">
      <div className="empty">
        <p>TODO：渲染 evalData 为评测看板（见上方注释）</p>
      </div>
    </main>
  );
}
