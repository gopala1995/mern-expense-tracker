import { useEffect, useState } from 'react';
import { CATEGORIES } from '../api';

const empty = { title: '', amount: '', type: 'expense', category: 'Food', date: new Date().toISOString().slice(0, 10), note: '' };

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setForm(editing ? { ...editing, date: editing.date.slice(0, 10), note: editing.note || '' } : empty);
    setError('');
  }, [editing]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required');
    if (!(Number(form.amount) > 0)) return setError('Amount must be greater than 0');
    setBusy(true);
    try { await onSubmit({ ...form, amount: Number(form.amount) }); setForm(empty); setError(''); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h2>{editing ? 'Edit transaction' : 'Add transaction'}</h2>
      {error && <p className="error" role="alert">{error}</p>}
      <input placeholder="Title" value={form.title} onChange={set('title')} maxLength={100} />
      <div className="row">
        <input type="number" step="0.01" placeholder="Amount" value={form.amount} onChange={set('amount')} />
        <select value={form.type} onChange={set('type')}><option value="expense">Expense</option><option value="income">Income</option></select>
      </div>
      <div className="row">
        <select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input type="date" value={form.date} onChange={set('date')} />
      </div>
      <input placeholder="Note (optional)" value={form.note} onChange={set('note')} maxLength={300} />
      <div className="row">
        <button disabled={busy}>{busy ? 'Saving…' : editing ? 'Update' : 'Add'}</button>
        {editing && <button type="button" className="ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
