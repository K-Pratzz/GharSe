import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    role: 'customer', name: '', email: '', password: '', phone: '', area: '', address: '', kitchenName: '', bio: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const isCook = form.role === 'cook';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user = await register(form);
      navigate(user.role === 'cook' ? '/cook' : '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Join GharSe 🍲" subtitle="Eat home-style food, or start cooking for your neighbourhood.">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          {[['customer', '🍽️', 'I want to eat'], ['cook', '👩‍🍳', 'I want to cook']].map(([val, icon, text]) => (
            <button
              type="button"
              key={val}
              onClick={() => setForm({ ...form, role: val })}
              className={`rounded-xl border-2 p-3 text-left transition ${
                form.role === val ? 'border-brand bg-brand/5' : 'border-gray-200 bg-white hover:border-brand/40'
              }`}
            >
              <span className="text-2xl">{icon}</span>
              <p className="mt-1 text-sm font-semibold text-gray-900">{text}</p>
            </button>
          ))}
        </div>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Full name</label><input className="input" required value={form.name} onChange={set('name')} /></div>
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={set('phone')} /></div>
        </div>
        <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={set('email')} /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Password (min 6)</label><input className="input" type="password" minLength={6} required value={form.password} onChange={set('password')} /></div>
          <div><label className="label">Area</label><input className="input" placeholder="e.g. Sector 3" value={form.area} onChange={set('area')} /></div>
        </div>

        {isCook ? (
          <>
            <div><label className="label">Kitchen name</label><input className="input" required value={form.kitchenName} onChange={set('kitchenName')} /></div>
            <div><label className="label">About your food</label><textarea className="input" rows={2} maxLength={300} value={form.bio} onChange={set('bio')} /></div>
            <p className="rounded-lg bg-yellow-50 p-3 text-xs text-yellow-800">
              New kitchens are reviewed by an admin before they can publish meals.
            </p>
          </>
        ) : (
          <div><label className="label">Default address</label><input className="input" value={form.address} onChange={set('address')} /></div>
        )}

        <button className="btn-primary w-full !py-3 text-base" disabled={busy}>{busy ? 'Creating account...' : 'Create account'}</button>
        <p className="text-center text-sm text-gray-600">
          Already registered? <Link to="/login" className="font-semibold text-brand hover:underline">Login</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
