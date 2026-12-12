import { useCallback, useEffect, useState } from 'react';
import { api, CATEGORIES } from './api';
import Summary from './components/Summary.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ q: '', type: '', category: '' });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [list, sum] = await Promise.all([api.list(filters), api.summary()]);
      setItems(list); setSummary(sum); setError('');
    } catch (e) { setError(`Could not load data: ${e.message}`); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]); // debounce search

  const save = async (data) => {
    editing ? await api.update(editing._id, data) : await api.create(data);
    setEditing(null);
    await load();
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try { await api.remove(id); await load(); } catch (e) { setError(e.message); }
  };
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <main>
      <h1>💸 Expense Tracker</h1>
      {error && <p className="error" role="alert">{error}</p>}
      <Summary summary={summary} />
      <ExpenseForm editing={editing} onSubmit={save} onCancel={() => setEditing(null)} />
      <section className="card">
        <div className="row filters">
          <input placeholder="Search title…" value={filters.q} onChange={setF('q')} />
          <select value={filters.type} onChange={setF('type')}><option value="">All types</option><option value="expense">Expense</option><option value="income">Income</option></select>
          <select value={filters.category} onChange={setF('category')}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </div>
        {loading ? <p className="muted">Loading…</p> : <ExpenseList items={items} onEdit={setEditing} onDelete={remove} />}
      </section>
    </main>
  );
}
