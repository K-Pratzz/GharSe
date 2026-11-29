import { useEffect, useState } from 'react';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () =>
    api('/orders/my-orders')
      .then(setOrders)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await api(`/orders/${id}/cancel`, { method: 'PATCH' });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-xl font-bold text-brand">My orders</h1>
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="text-gray-500">Loading...</p>}
      {!loading && orders.length === 0 && <p className="card text-center text-gray-500">No orders yet.</p>}

      {orders.map((o) => (
        <div key={o._id} className="card">
          <div className="flex items-center justify-between">
            <p className="font-semibold">{o.orderNumber}</p>
            <StatusBadge status={o.status} />
          </div>
          <p className="text-sm text-gray-500">
            {o.cook?.kitchenName} · {new Date(o.createdAt).toLocaleString()} · {o.fulfilmentType}
          </p>
          <ul className="mt-2 text-sm">
            {o.items.map((i) => (
              <li key={i.meal}>{i.quantity} × {i.name} — ₹{i.price * i.quantity}</li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between">
            <p className="font-bold text-brand">Total ₹{o.totalAmount}</p>
            {o.status === 'pending' && <button className="btn-danger !py-1" onClick={() => cancel(o._id)}>Cancel</button>}
            {o.status === 'ready' && o.cook?.phone && <span className="text-sm text-gray-600">Cook: {o.cook.phone}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
