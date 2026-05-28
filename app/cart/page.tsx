'use client';
import { useState } from 'react';
import { useCart } from '@/lib/cart-context';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CartPage() {
  const { items, removeItem, updateQty, clearCart, total } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState('');

  const handleCheckout = async () => {
    if (!user) { router.push('/login'); return; }
    if (items.length === 0) return;
    setLoading(true);
    setError('');
    try {
      const orderItems = items.map(i => ({
        productId: i.product.id,
        productName: i.product.name,
        quantity: i.quantity,
        unitPrice: i.product.price,
      }));
      const res = await api.createOrder({ items: orderItems, notes });
      clearCart();
      router.push(`/orders/${res.orderId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div style={{ maxWidth: 800, margin: '80px auto', padding: 24, textAlign: 'center' }}>
        <div style={{ fontSize: 80, marginBottom: 24 }}>🛒</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 16 }}>Your cart is empty</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 32 }}>Add some products to get started</p>
        <Link href="/" className="btn-primary">Browse Products</Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 32 }}>Shopping Cart</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>
        {/* Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map(item => (
            <div key={item.product.id} className="glass-card" style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
              <div style={{ width: 80, height: 80, borderRadius: 12, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, flexShrink: 0 }}>
                {item.product.imageUrl
                  ? <img src={item.product.imageUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12 }} alt={item.product.name} />
                  : '📦'}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontWeight: 600, marginBottom: 4 }}>{item.product.name}</h3>
                <p style={{ color: 'var(--accent)', fontWeight: 700 }}>฿{item.product.price.toLocaleString()}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button onClick={() => updateQty(item.product.id, item.quantity - 1)} style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'white', cursor: 'pointer', fontSize: 16 }}>-</button>
                <span style={{ fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                <button onClick={() => updateQty(item.product.id, item.quantity + 1)} style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'white', cursor: 'pointer', fontSize: 16 }}>+</button>
              </div>
              <div style={{ textAlign: 'right', minWidth: 100 }}>
                <div style={{ fontWeight: 700, fontSize: 16 }}>฿{(item.product.price * item.quantity).toLocaleString()}</div>
                <button onClick={() => removeItem(item.product.id)} style={{ color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, marginTop: 4 }}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div>
          <div className="glass-card" style={{ padding: 24, position: 'sticky', top: 90 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Order Summary</h2>
            {items.map(item => (
              <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14, color: 'var(--text-secondary)' }}>
                <span>{item.product.name} × {item.quantity}</span>
                <span>฿{(item.product.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px solid var(--border)', marginTop: 16, paddingTop: 16, display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 18 }}>
              <span>Total</span>
              <span style={{ color: 'var(--accent)' }}>฿{total.toLocaleString()}</span>
            </div>

            <textarea
              className="input-field"
              placeholder="Order notes (optional)"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              style={{ marginTop: 16, resize: 'vertical', minHeight: 80 }}
            />

            {error && (
              <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--danger-light)', borderRadius: 8, color: 'var(--danger)', fontSize: 14 }}>{error}</div>
            )}

            <button className="btn-primary" onClick={handleCheckout} disabled={loading} style={{ width: '100%', marginTop: 16, padding: '14px', fontSize: 15 }}>
              {loading ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : user ? 'Place Order' : 'Login to Checkout'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
