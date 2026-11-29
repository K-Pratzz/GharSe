import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();

  const link = ({ isActive }) =>
    `text-sm font-medium ${isActive ? 'text-sun' : 'text-white/90 hover:text-white'}`;

  return (
    <header className="bg-brand">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-white">GharSe</span>
          <span className="hidden text-xs text-sun sm:inline">Home food, closer to you.</span>
        </Link>

        <div className="flex items-center gap-5">
          <NavLink to="/" end className={link}>Today's Menu</NavLink>

          {user?.role === 'customer' && (
            <>
              <NavLink to="/my-orders" className={link}>My Orders</NavLink>
              <NavLink to="/cart" className={link}>Cart{count > 0 && ` (${count})`}</NavLink>
            </>
          )}
          {user?.role === 'cook' && <NavLink to="/cook" className={link}>My Kitchen</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" className={link}>Admin</NavLink>}

          {user ? (
            <button
              className="btn-accent !py-1"
              onClick={() => { logout(); navigate('/'); }}
            >
              Logout ({user.name.split(' ')[0]})
            </button>
          ) : (
            <>
              <NavLink to="/login" className={link}>Login</NavLink>
              <Link to="/register" className="btn-accent !py-1">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
