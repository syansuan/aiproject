import { evalData } from '../data/evalData.js';

// ★ 任务拆解：一次只做一步，每步做完保存 → 浏览器确认 → 再做下一步。
//   「不知道写啥」的解法不是想清楚全部再写，是先把最小的一块显示出来。
//
// 数据形状（已替你确认）：
//   meta.基线成绩  字符串："v1（5题）：7/15。v2（15题）：18/45（40%）"
//   meta.历史     数组，3 条：v0 / v1 / v2 的演进记录（每条是字符串）
//   meta.hit判定规则  字符串（三条规则挤在一段里）
//   cases        15 道题：{ id, question, top3, scores, hit, answer_ok, note }
//   cases[].hit  ★ 整数 0~3 = 该题 3 个槽位里命中几个（不是 0/1！）
//                全部加起来应该 = 18，和 meta 里的 18/45 对账

export default function EvalPage() {
  const { meta, cases } = evalData;

  // ── 第 1 步：用代码算出命中槽位数（一行 reduce，别手数）────
  const hitSum = cases.reduce((sum, c) => sum + c.hit, 0);
  const total = cases.length * 3;
  // 先 console.log(hitSum, total)，确认是 18 / 45 再渲染

  // ── 第 2 步：最小可视块 ────────────────────────────────
  // 把下面 TODO 占位换成一行：<p>{meta.基线成绩}</p>，浏览器确认能显示

  // ── 第 3 步：演进历史 ──────────────────────────────────
  // meta.历史.map(...) 渲染 v0→v1→v2 三行

  // ── 第 4 步：15 题表格 ─────────────────────────────────
  // cases.map(...) 每行：id / question / hit / note
  // hit ≥ 1 的行加高亮（条件 className：className={c.hit > 0 ? 'xx' : ''}）
  // note 可能很长，先用 CSS 截断或 title 属性悬停显示

  // ── 进阶：top3 + scores ───────────────────────────────
  // 每题把 top3 的三块渲染出来，score 用 .toFixed(4)

  return (
    <main className="chat">
      <div>
        <p>
          {meta.基线成绩}
          <span>
            {hitSum} / {total}
          </span>
        </p>
        {meta.历史.map((v) => (
          <div key={v}>{v}</div>
        ))}
        <table>
          <thead>
            <tr>
              <th>id</th>
              <th>question</th>
              <th>hit</th>
              <th>note</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c) => (
              <tr key={c.id} className={c.hit > 0 ? 'highlight' : ''}>
                <td>{c.id}</td>
                <td>{c.question}</td>
                <td>{c.hit}</td>
                <td title={c.note}>{c.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
