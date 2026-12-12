export default function ExpenseList({ items, onEdit, onDelete }) {
  if (!items.length) return <p className="muted">No transactions found.</p>;
  return (
    <ul className="list">
      {items.map((t) => (
        <li key={t._id}>
          <div>
            <strong>{t.title}</strong>
            <small>{t.category} · {new Date(t.date).toLocaleDateString()}{t.note ? ` · ${t.note}` : ''}</small>
          </div>
          <span className={t.type === 'income' ? 'pos' : 'neg'}>{t.type === 'income' ? '+' : '−'}{t.amount.toFixed(2)}</span>
          <button className="ghost" onClick={() => onEdit(t)}>Edit</button>
          <button className="ghost danger" onClick={() => onDelete(t._id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}
