import { evalData } from '../data/evalData.js';

// 评测看板：把 data/eval_set.json 的基线数据可视化。
// hit 是 0~3 的整数（该题 3 个检索槽位命中几个），15 题总和与 meta 的 18/45 对账。

export default function EvalPage() {
  const { meta, cases } = evalData;

  // 代码算对账数字：meta 写的 18/45 必须能用数据重新算出来，证明没撒谎
  const hitSum = cases.reduce((sum, c) => sum + c.hit, 0);
  const total = cases.length * 3;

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
