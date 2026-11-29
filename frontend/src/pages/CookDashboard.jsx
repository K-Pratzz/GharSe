import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

const EMPTY = { name: '', description: '', price: '', quantity: '', isVeg: true };
const NEXT = { pending: ['accepted', 'rejected'], accepted: ['ready'], ready: ['completed'] };

export default function CookDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('orders');
  const [meals, setMeals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [m, o, s] = await Promise.all([api('/cook/meals'), api('/cook/orders'), api('/cook/stats')]);
      setMeals(m); setOrders(o); setStats(s);
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, []);

  const publish = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api('/cook/meals', { method: 'POST', body: { ...form, price: Number(form.price), quantity: Number(form.quantity) } });
      setForm(EMPTY);
      load();
    } catch (err) { setError(err.message); }
  };

  const act = async (fn) => {
    setError('');
    try { await fn(); load(); } catch (err) { setError(err.message); }
  };

  const today = new Date().toLocaleDateString('en-CA');

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-brand">{user.kitchenName}</h1>
        {!user.isVerified && (
          <p className="mt-2 rounded bg-yellow-50 p-3 text-sm text-yellow-800">
            Your kitchen is awaiting admin verification. You can publish meals once approved.
          </p>
        )}
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Pending orders', stats.pendingOrders],
            ['Completed', stats.completedOrders],
            ['Gross sales', `₹${stats.grossSales}`],
            ['Net earnings', `₹${stats.netEarnings}`],
          ].map(([k, v]) => (
            <div key={k} className="card">
              <p className="text-xs uppercase text-gray-500">{k}</p>
              <p className="text-xl font-bold text-brand">{v}</p>
            </div>
          ))}
        </div>
      )}

      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="flex gap-2">
        {['orders', 'meals'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={tab === t ? 'btn-primary' : 'btn-outline'}>
            {t === 'orders' ? 'Incoming orders' : 'My menu'}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 && <p className="card text-center text-gray-500">No orders yet.</p>}
          {orders.map((o) => (
            <div key={o._id} className="card">
              <div className="flex items-center justify-between">
                <p className="font-semibold">{o.orderNumber} · {o.customer?.name}</p>
                <StatusBadge status={o.status} />
              </div>
              <p className="text-sm text-gray-500">
                {o.fulfilmentType === 'delivery' ? `Deliver to: ${o.deliveryAddress}` : 'Self pickup'}
                {o.customer?.phone && ` · ${o.customer.phone}`}
              </p>
              <ul className="mt-2 text-sm">
                {o.items.map((i) => <li key={i.meal}>{i.quantity} × {i.name}</li>)}
              </ul>
              {o.note && <p className="mt-1 text-sm italic text-gray-600">“{o.note}”</p>}
              <div className="mt-3 flex items-center justify-between">
                <p className="font-bold text-brand">₹{o.totalAmount}</p>
                <div className="flex gap-2">
                  {(NEXT[o.status] || []).map((s) => (
                    <button
                      key={s}
                      className={s === 'rejected' ? 'btn-danger !py-1' : 'btn-primary !py-1'}
                      onClick={() => act(() => api(`/cook/orders/${o._id}/status`, { method: 'PATCH', body: { status: s } }))}
                    >
                      {s === 'accepted' ? 'Accept' : s === 'rejected' ? 'Reject' : s === 'ready' ? 'Mark ready' : 'Complete'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'meals' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <form onSubmit={publish} className="card space-y-3 lg:col-span-1">
            <h2 className="font-semibold text-brand">Publish today's dish</h2>
            <div><label className="label">Dish name</label><input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div><label className="label">Description</label><textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Price (₹)</label><input className="input" type="number" min="1" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
              <div><label className="label">Portions</label><input className="input" type="number" min="1" required value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} /></div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isVeg} onChange={(e) => setForm({ ...form, isVeg: e.target.checked })} /> Vegetarian
            </label>
            <button className="btn-primary w-full" disabled={!user.isVerified}>Publish</button>
          </form>

          <div className="space-y-3 lg:col-span-2">
            {meals.length === 0 && <p className="card text-center text-gray-500">You have not published any meals.</p>}
            {meals.map((m) => (
              <div key={m._id} className="card flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{m.name} <span className="text-sm font-normal text-gray-500">₹{m.price}</span></p>
                  <p className="text-xs text-gray-500">
                    {m.menuDate === today ? 'Today' : m.menuDate} · {m.quantityAvailable}/{m.quantityPublished} left
                    {!m.isActive && ' · hidden'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    className="btn-outline !py-1"
                    onClick={() => act(() => api(`/cook/meals/${m._id}`, { method: 'PUT', body: { isActive: !m.isActive } }))}
                  >
                    {m.isActive ? 'Hide' : 'Show'}
                  </button>
                  <button
                    className="btn-danger !py-1"
                    onClick={() => window.confirm('Delete this meal?') && act(() => api(`/cook/meals/${m._id}`, { method: 'DELETE' }))}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
