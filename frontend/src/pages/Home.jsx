import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { Link } from 'react-router-dom';

export default function Home() {
  const { user } = useAuth();
  const { add } = useCart();
  const [meals, setMeals] = useState([]);
  const [filters, setFilters] = useState({ q: '', isVeg: '', maxPrice: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
    setLoading(true);
    const t = setTimeout(() => {
      api(`/meals?${params}`)
        .then((d) => { setMeals(d); setError(''); })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    }, 250); // debounce typing in the search box
    return () => clearTimeout(t);
  }, [filters]);

  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  const addToCart = (meal) => {
    add(meal);
    setToast(`${meal.name} added to cart`);
    setTimeout(() => setToast(''), 1500);
  };

  return (
    <div>
      <section className="mb-6 rounded-2xl bg-brand p-6 text-white">
        <h1 className="text-2xl font-bold sm:text-3xl">Today's home-cooked menu</h1>
        <p className="mt-1 text-white/80">
          Fresh, limited-portion meals from verified home cooks near you. Pay on pickup or delivery.
        </p>
      </section>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <input className="input" placeholder="Search dishes..." value={filters.q} onChange={set('q')} />
        <select className="input" value={filters.isVeg} onChange={set('isVeg')}>
          <option value="">Veg & Non-veg</option>
          <option value="true">Veg only</option>
          <option value="false">Non-veg only</option>
        </select>
        <select className="input" value={filters.maxPrice} onChange={set('maxPrice')}>
          <option value="">Any price</option>
          <option value="70">Up to ₹70</option>
          <option value="100">Up to ₹100</option>
          <option value="150">Up to ₹150</option>
        </select>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-10 rounded-lg bg-brand-dark px-4 py-2 text-sm text-white shadow-lg">{toast}</div>
      )}
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {loading && <p className="text-gray-500">Loading menu...</p>}
      {!loading && !error && meals.length === 0 && (
        <p className="card text-center text-gray-500">No meals match right now. Check back later today!</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {meals.map((m) => (
          <article key={m._id} className="card flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-gray-900">{m.name}</h3>
              <span
                title={m.isVeg ? 'Veg' : 'Non-veg'}
                className={`mt-1 inline-block h-4 w-4 shrink-0 rounded-sm border-2 ${m.isVeg ? 'border-green-600' : 'border-red-600'}`}
              >
                <span className={`m-auto mt-[2px] block h-1.5 w-1.5 rounded-full ${m.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
              </span>
            </div>
            <p className="mt-1 flex-1 text-sm text-gray-600">{m.description}</p>
            <p className="mt-2 text-xs text-gray-500">
              by <span className="font-medium text-brand">{m.cook?.kitchenName}</span> · {m.cook?.area}
            </p>
            <div className="mt-3 flex items-center justify-between">
              <div>
                <p className="text-lg font-bold text-brand">₹{m.price}</p>
                <p className={`text-xs ${m.quantityAvailable <= 3 ? 'text-red-600' : 'text-gray-500'}`}>
                  {m.quantityAvailable} portions left
                </p>
              </div>
              {user?.role === 'customer' ? (
                <button className="btn-primary" onClick={() => addToCart(m)}>Add</button>
              ) : !user ? (
                <Link to="/login" className="btn-outline">Login to order</Link>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
