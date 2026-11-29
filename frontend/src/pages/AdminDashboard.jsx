import { useEffect, useState } from 'react';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function AdminDashboard() {
  const [tab, setTab] = useState('cooks');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [meals, setMeals] = useState([]);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const [s, u, o, m] = await Promise.all([
        api('/admin/stats'), api('/admin/users'), api('/admin/orders'), api('/admin/meals'),
      ]);
      setStats(s); setUsers(u); setOrders(o); setMeals(m);
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, []);

  const act = async (fn) => {
    setError('');
    try { await fn(); load(); } catch (e) { setError(e.message); }
  };

  const cooks = users.filter((u) => u.role === 'cook');

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-brand">Admin dashboard</h1>

      {stats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Customers', stats.customers],
            ['Verified cooks', stats.verifiedCooks],
            ['Cooks pending', stats.pendingCooks],
            ['Total orders', stats.totalOrders],
            ['GMV', `₹${stats.gmv}`],
            ['Commission', `₹${stats.commissionEarned}`],
            ['Completed', stats.completedOrders],
            ['Live meals', stats.meals],
          ].map(([k, v]) => (
            <div key={k} className="card">
              <p className="text-xs uppercase text-gray-500">{k}</p>
              <p className="text-xl font-bold text-brand">{v}</p>
            </div>
          ))}
        </div>
      )}

      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {[['cooks', 'Cooks'], ['users', 'All users'], ['orders', 'Orders'], ['meals', 'Meals']].map(([k, t]) => (
          <button key={k} onClick={() => setTab(k)} className={tab === k ? 'btn-primary' : 'btn-outline'}>{t}</button>
        ))}
      </div>

      {tab === 'cooks' && (
        <div className="space-y-3">
          {cooks.map((c) => (
            <div key={c._id} className="card flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{c.kitchenName} <span className="text-sm font-normal text-gray-500">({c.name})</span></p>
                <p className="text-sm text-gray-500">{c.email} · {c.area || 'no area'} · {c.phone || 'no phone'}</p>
                {c.bio && <p className="text-sm text-gray-600">{c.bio}</p>}
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.isVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {c.isVerified ? 'Verified' : 'Pending'}
                </span>
                <button
                  className={c.isVerified ? 'btn-outline !py-1' : 'btn-primary !py-1'}
                  onClick={() => act(() => api(`/admin/cooks/${c._id}/verify`, { method: 'PATCH', body: { verified: !c.isVerified } }))}
                >
                  {c.isVerified ? 'Revoke' : 'Verify'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-gray-500">
              <tr><th className="p-2">Name</th><th>Email</th><th>Role</th><th>Status</th><th /></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t">
                  <td className="p-2">{u.name}</td>
                  <td>{u.email}</td>
                  <td className="capitalize">{u.role}</td>
                  <td>{u.isActive ? 'Active' : 'Deactivated'}</td>
                  <td className="text-right">
                    {u.role !== 'admin' && (
                      <button
                        className={u.isActive ? 'btn-danger !py-1' : 'btn-primary !py-1'}
                        onClick={() => act(() => api(`/admin/users/${u._id}/status`, { method: 'PATCH', body: { isActive: !u.isActive } }))}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'orders' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-gray-500">
              <tr><th className="p-2">Order</th><th>Customer</th><th>Kitchen</th><th>Total</th><th>Commission</th><th>Status</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-t">
                  <td className="p-2">{o.orderNumber}</td>
                  <td>{o.customer?.name}</td>
                  <td>{o.cook?.kitchenName}</td>
                  <td>₹{o.totalAmount}</td>
                  <td>₹{o.commission}</td>
                  <td><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'meals' && (
        <div className="space-y-3">
          {meals.map((m) => (
            <div key={m._id} className="card flex items-center justify-between">
              <div>
                <p className="font-semibold">{m.name} <span className="text-sm font-normal text-gray-500">₹{m.price}</span></p>
                <p className="text-xs text-gray-500">{m.cook?.kitchenName} · {m.menuDate} · {m.quantityAvailable} left</p>
              </div>
              <button
                className="btn-danger !py-1"
                onClick={() => window.confirm('Remove this listing?') && act(() => api(`/admin/meals/${m._id}`, { method: 'DELETE' }))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
