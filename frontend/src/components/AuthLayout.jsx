import { Link } from 'react-router-dom';

const FOODS = [
  { e: '🍛', t: 'Rajma Chawal', c: "Asha's Rasoi", cls: 'left-6 top-24 rotate-[-6deg]' },
  { e: '🥞', t: 'Aloo Paratha', c: 'Fresh & hot', cls: 'right-8 top-48 rotate-[5deg]' },
  { e: '🍚', t: 'Idli Sambar', c: 'Meena Meals', cls: 'left-16 bottom-28 rotate-[4deg]' },
];

// Split-screen layout: food-themed panel on the left, form on the right.
// Optional: drop a photo at frontend/public/auth-bg.jpg and it appears behind the green overlay.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="-mx-4 -my-6 grid min-h-[calc(100vh-56px)] lg:grid-cols-2">
      {/* Left: visual panel */}
      <div
        className="relative hidden overflow-hidden lg:block"
        style={{ background: "url('/auth-bg.jpg') center/cover, linear-gradient(135deg,#0e3b20,#14532d 60%,#1f7a43)" }}
      >
        <div className="absolute inset-0 bg-brand-dark/70" />
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-sun/20 blur-2xl" />
        <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-sun/10 blur-2xl" />

        {/* big plate illustration */}
        <svg viewBox="0 0 200 200" className="absolute left-1/2 top-1/2 w-72 -translate-x-1/2 -translate-y-1/2 opacity-95">
          <circle cx="100" cy="100" r="92" fill="#fdf8ec" />
          <circle cx="100" cy="100" r="76" fill="#f7ecce" stroke="#f2c94c" strokeWidth="3" />
          <circle cx="78" cy="88" r="26" fill="#f4e4b1" />
          <circle cx="126" cy="92" r="22" fill="#b4532a" />
          <circle cx="100" cy="128" r="20" fill="#3f8f4f" />
          <circle cx="70" cy="84" r="3" fill="#e0c878" /><circle cx="86" cy="94" r="3" fill="#e0c878" />
          <circle cx="120" cy="86" r="3" fill="#d4824f" /><circle cx="132" cy="98" r="3" fill="#d4824f" />
          <path d="M60 40c10-14 20 4 30-10M105 36c10-14 20 4 30-10" stroke="#fdf8ec" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".7" />
        </svg>

        {FOODS.map((f) => (
          <div key={f.t} className={`absolute flex items-center gap-3 rounded-xl bg-white/95 px-3 py-2 shadow-xl ${f.cls}`}>
            <span className="text-2xl">{f.e}</span>
            <div>
              <p className="text-sm font-semibold text-gray-900">{f.t}</p>
              <p className="text-xs text-gray-500">{f.c}</p>
            </div>
          </div>
        ))}

        <div className="absolute bottom-8 left-8 right-8 text-white">
          <p className="text-3xl font-bold">Home food, <span className="text-sun">closer to you.</span></p>
          <p className="mt-2 max-w-sm text-sm text-white/80">
            Fresh, limited-portion meals from verified home cooks around your campus.
          </p>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex items-center justify-center bg-cream px-4 py-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-6 inline-flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-lg">🍲</span>
            <span className="text-xl font-bold text-brand">GharSe</span>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          <p className="mb-6 mt-1 text-gray-600">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
