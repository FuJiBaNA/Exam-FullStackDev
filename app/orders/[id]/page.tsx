'use client';
import { useState, useEffect } from 'react';
import { api, Order } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

const statusColors: Record<string, string> = {
  PENDING: 'badge-warning', CONFIRMED: 'badge-success', CANCELLED: 'badge-danger',
};

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) { router.push('/login'); return; }
    if (!authLoading && user && id) {
      api.getOrder(id as string).then(setOrder).catch(() => router.push('/orders')).finally(() => setLoading(false));
    }
  }, [user, authLoading, id]);

  const handleCancel = async () => {
    if (!order) return;
    setCancelling(true);
    try {
      await api.cancelOrder(order.id);
      setOrder(prev => prev ? { ...prev, status: 'CANCELLED' } : null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Cancel failed');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}><div className="spinner" style={{ width: 48, height: 48 }} /></div>;
  if (!order) return null;

  return (
    <div style={{ maxWidth: 700, margin: '40px auto', padding: '0 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        <Link href="/orders" className="btn-secondary" style={{ padding: '8px 16px' }}>← Back</Link>
        <h1 style={{ fontSize: 24, fontWeight: 800 }}>Order Details</h1>
      </div>

      <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace', marginBottom: 8 }}>Order ID: {order.id}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleString()}</div>
          </div>
          <span className={`badge ${statusColors[order.status] || 'badge-accent'}`} style={{ fontSize: 14, padding: '4px 14px' }}>{order.status}</span>
        </div>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20 }}>
          <h3 style={{ fontWeight: 600, marginBottom: 16 }}>Items</h3>
          {order.items.map(item => (
            <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight: 500 }}>{item.productName}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>฿{item.unitPrice.toLocaleString()} × {item.quantity}</div>
              </div>
              <div style={{ fontWeight: 700, color: 'var(--accent)' }}>฿{item.subtotal.toLocaleString()}</div>
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 18, fontWeight: 800 }}>
            <span>Total</span>
            <span style={{ color: 'var(--accent)' }}>฿{order.totalAmount.toLocaleString()}</span>
          </div>
        </div>

        {order.notes && (
          <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 8 }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Notes</div>
            <div style={{ fontSize: 14 }}>{order.notes}</div>
          </div>
        )}

        {order.status === 'PENDING' && (
          <button className="btn-danger" onClick={handleCancel} disabled={cancelling} style={{ marginTop: 20, width: '100%', padding: '12px' }}>
            {cancelling ? 'Cancelling...' : '✕ Cancel Order'}
          </button>
        )}
      </div>
    </div>
  );
}
