import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Cart() {
  const { user } = useAuth();
  const { items, setQty, remove, clear, total } = useCart();
  const navigate = useNavigate();
  const [fulfilmentType, setFulfilmentType] = useState('pickup');
  const [deliveryAddress, setDeliveryAddress] = useState(user?.address || '');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (items.length === 0) {
    return (
      <div className="card mx-auto max-w-md text-center">
        <p className="text-gray-600">Your cart is empty.</p>
        <Link to="/" className="btn-primary mt-3">Browse today's menu</Link>
      </div>
    );
  }

  const placeOrder = async () => {
    setBusy(true);
    setError('');
    try {
      await api('/orders', {
        method: 'POST',
        body: {
          items: items.map((i) => ({ mealId: i.meal._id, quantity: i.quantity })),
          fulfilmentType,
          deliveryAddress: fulfilmentType === 'delivery' ? deliveryAddress : undefined,
          note,
        },
      });
      clear();
      navigate('/my-orders');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <h1 className="text-xl font-bold text-brand">Your cart</h1>
      <p className="text-sm text-gray-600">From {items[0].meal.cook?.kitchenName}</p>

      <div className="card divide-y">
        {items.map(({ meal, quantity }) => (
          <div key={meal._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div>
              <p className="font-medium">{meal.name}</p>
              <p className="text-sm text-gray-500">₹{meal.price} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-outline !px-2 !py-0.5" onClick={() => setQty(meal._id, quantity - 1)}>−</button>
              <span className="w-6 text-center">{quantity}</span>
              <button className="btn-outline !px-2 !py-0.5" onClick={() => setQty(meal._id, quantity + 1)}>+</button>
              <span className="w-16 text-right font-semibold">₹{meal.price * quantity}</span>
              <button className="text-sm text-red-600" onClick={() => remove(meal._id)}>Remove</button>
            </div>
          </div>
        ))}
      </div>

      <div className="card space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {['pickup', 'delivery'].map((t) => (
            <button key={t} type="button" onClick={() => setFulfilmentType(t)} className={fulfilmentType === t ? 'btn-primary' : 'btn-outline'}>
              {t === 'pickup' ? 'Self pickup' : 'Local delivery'}
            </button>
          ))}
        </div>
        {fulfilmentType === 'delivery' && (
          <div>
            <label className="label">Delivery address</label>
            <input className="input" value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} />
          </div>
        )}
        <div>
          <label className="label">Note for the cook (optional)</label>
          <input className="input" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <p className="text-sm text-gray-500">Payment: Cash on pickup / delivery</p>
      </div>

      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="flex items-center justify-between">
        <p className="text-lg font-bold">Total: ₹{total}</p>
        <button className="btn-accent" disabled={busy} onClick={placeOrder}>
          {busy ? 'Placing...' : 'Place order'}
        </button>
      </div>
    </div>
  );
}
