'use client';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { useCart } from '@/lib/cart-context';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <nav style={{
      background: 'rgba(17,24,39,0.95)',
      backdropFilter: 'blur(10px)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0, zIndex: 100,
      height: '70px',
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none' }}>
          <span style={{ fontSize: 22, fontWeight: 800, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ⚡ ShopFlow
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Link href="/" className="btn-secondary" style={{ padding: '8px 16px', fontSize: 14 }}>Products</Link>
          {user && (
            <>
              <Link href="/cart" className="btn-secondary" style={{ padding: '8px 16px', fontSize: 14, position: 'relative' }}>
                🛒 Cart
                {itemCount > 0 && (
                  <span style={{ position: 'absolute', top: -6, right: -6, background: '#6366f1', color: 'white', borderRadius: '50%', width: 20, height: 20, fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{itemCount}</span>
                )}
              </Link>
              <Link href="/orders" className="btn-secondary" style={{ padding: '8px 16px', fontSize: 14 }}>My Orders</Link>
              {isAdmin && (
                <Link href="/admin" className="btn-secondary" style={{ padding: '8px 16px', fontSize: 14, borderColor: '#6366f1', color: '#6366f1' }}>⚙️ Admin</Link>
              )}
            </>
          )}

          {/* Auth */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: 'white' }}>
                  {user.name[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</div>
                  <div style={{ fontSize: 11, color: user.role === 'ADMIN' ? '#6366f1' : 'var(--text-muted)' }}>{user.role}</div>
                </div>
              </div>
              <button onClick={handleLogout} className="btn-danger" style={{ padding: '6px 14px', fontSize: 13 }}>Logout</button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <Link href="/login" className="btn-secondary" style={{ padding: '8px 16px', fontSize: 14 }}>Login</Link>
              <Link href="/register" className="btn-primary" style={{ padding: '8px 16px', fontSize: 14 }}>Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
