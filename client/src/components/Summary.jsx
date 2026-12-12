const fmt = (n) => n.toLocaleString(undefined, { style: 'currency', currency: 'USD' });

export default function Summary({ summary }) {
  if (!summary) return null;
  const max = Math.max(1, ...summary.byCategory.map((c) => c.total));
  return (
    <section className="card">
      <div className="totals">
        <div><small>Income</small><strong className="pos">{fmt(summary.income)}</strong></div>
        <div><small>Expenses</small><strong className="neg">{fmt(summary.expense)}</strong></div>
        <div><small>Balance</small><strong>{fmt(summary.balance)}</strong></div>
      </div>
      {summary.byCategory.map((c) => (
        <div className="bar-row" key={c.category}>
          <span>{c.category}</span>
          <div className="bar"><div style={{ width: `${(c.total / max) * 100}%` }} /></div>
          <span>{fmt(c.total)}</span>
        </div>
      ))}
    </section>
  );
}
