'use client';
import { useState, useEffect } from 'react';
import { api, Order } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const statusColors: Record<string, string> = {
  PENDING: 'badge-warning',
  CONFIRMED: 'badge-success',
  CANCELLED: 'badge-danger',
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!authLoading && user) {
      api.getOrders().then(setOrders).catch(console.error).finally(() => setLoading(false));
    }
  }, [user, authLoading]);

  if (loading || authLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><div className="spinner" style={{ width: 48, height: 48 }} /></div>;
  }

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', padding: '0 24px' }}>
      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 32 }}>My Orders</h1>

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>📋</div>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>No orders yet</p>
          <Link href="/" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {orders.map(order => (
            <Link href={`/orders/${order.id}`} key={order.id} style={{ textDecoration: 'none' }}>
              <div className="glass-card" style={{ padding: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, fontFamily: 'monospace' }}>#{order.id.slice(0, 8)}...</div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>
                    {order.items?.length ?? '?'} items
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                    {new Date(order.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent)', marginBottom: 8 }}>฿{order.totalAmount.toLocaleString()}</div>
                  <span className={`badge ${statusColors[order.status] || 'badge-accent'}`}>{order.status}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
