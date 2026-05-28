'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api, Order } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const statusColors: Record<string, string> = {
  PENDING: 'badge-warning',
  CONFIRMED: 'badge-success',
  CANCELLED: 'badge-danger',
};

export default function AdminOrdersPage() {
  const { user, loading: authLoading, isAdmin } = useAuth();
  const router = useRouter();

  // Data states
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Selected order details inline modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      router.push('/');
      return;
    }
    if (!authLoading && user && isAdmin) {
      loadOrders();
    }
  }, [user, authLoading, isAdmin, router]);

  const loadOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await api.getOrders();
      setOrders(data || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to fetch all orders');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async (id: string) => {
    if (!confirm('Are you sure you want to confirm this order? Stock will be permanently deducted.')) return;
    setError('');
    setSuccess('');
    setUpdatingId(id);
    try {
      await api.confirmOrder(id);
      setSuccess(`Order #${id.slice(0, 8)} has been confirmed and fulfilled!`);
      loadOrders();
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(prev => prev ? { ...prev, status: 'CONFIRMED' } : null);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Fulfillment failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this order? Reserved stock will be returned to catalog inventory.')) return;
    setError('');
    setSuccess('');
    setUpdatingId(id);
    try {
      await api.cancelOrder(id);
      setSuccess(`Order #${id.slice(0, 8)} has been cancelled successfully.`);
      loadOrders();
      if (selectedOrder && selectedOrder.id === id) {
        setSelectedOrder(prev => prev ? { ...prev, status: 'CANCELLED' } : null);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Order cancellation failed');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleViewDetails = async (order: Order) => {
    setSelectedOrder(order);
    // Fetch full order to guarantee items list is present
    try {
      const full = await api.getOrder(order.id);
      setSelectedOrder(full);
    } catch {}
  };

  // Metrics
  const totalSales = orders
    .filter(o => o.status === 'CONFIRMED')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const pendingOrders = orders.filter(o => o.status === 'PENDING').length;

  if (authLoading || loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}>
        <div className="spinner" style={{ width: 48, height: 48 }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1000, margin: '40px auto', padding: '0 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }} className="fade-in">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <Link href="/admin" className="btn-secondary" style={{ padding: '6px 12px', fontSize: 13 }}>← Dashboard</Link>
            <h1 style={{ fontSize: 28, fontWeight: 800 }}>Manage Orders</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>Fulfill or cancel user orders and process payments</p>
        </div>
      </div>

      {/* Metrics Banner */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }} className="fade-in">
        <div className="glass-card" style={{ padding: 20, textAlign: 'center' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 4 }}>TOTAL SALES</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--success)' }}>฿{totalSales.toLocaleString()}</div>
        </div>
        <div className="glass-card" style={{ padding: 20, textAlign: 'center' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 4 }}>PENDING FULFILLMENT</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--warning)' }}>{pendingOrders}</div>
        </div>
        <div className="glass-card" style={{ padding: 20, textAlign: 'center' }}>
          <div style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 4 }}>TOTAL PLACED ORDERS</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent)' }}>{orders.length}</div>
        </div>
      </div>

      {/* Messages banner */}
      {error && (
        <div className="fade-in" style={{ padding: '12px 16px', background: 'var(--danger-light)', border: '1px solid var(--danger)', borderRadius: 8, color: 'var(--danger)', marginBottom: 20, fontSize: 14 }}>
          {error}
        </div>
      )}
      {success && (
        <div className="fade-in" style={{ padding: '12px 16px', background: 'var(--success-light)', border: '1px solid var(--success)', borderRadius: 8, color: 'var(--success)', marginBottom: 20, fontSize: 14 }}>
          {success}
        </div>
      )}

      {/* Orders Table */}
      <div className="glass-card fade-in" style={{ overflow: 'hidden' }}>
        {orders.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            No customer orders placed yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 800 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>ORDER ID</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>USER</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>DATE</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>TOTAL AMOUNT</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>STATUS</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13, textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '16px 24px', fontFamily: 'monospace', fontSize: 13, color: 'var(--accent)' }}>
                      #{o.id.slice(0, 8)}...
                    </td>
                    <td style={{ padding: '16px 24px', fontWeight: 500 }}>
                      User: {o.userId}
                    </td>
                    <td style={{ padding: '16px 24px', color: 'var(--text-secondary)', fontSize: 13 }}>
                      {new Date(o.createdAt).toLocaleString('th-TH')}
                    </td>
                    <td style={{ padding: '16px 24px', fontWeight: 700 }}>
                      ฿{o.totalAmount.toLocaleString()}
                    </td>
                    <td style={{ padding: '16px 24px' }}>
                      <span className={`badge ${statusColors[o.status] || 'badge-accent'}`}>{o.status}</span>
                    </td>
                    <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
                        <button onClick={() => handleViewDetails(o)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }}>🔍 View</button>
                        {o.status === 'PENDING' && (
                          <>
                            <button onClick={() => handleConfirm(o.id)} className="btn-primary" style={{ padding: '6px 12px', fontSize: 12, background: 'linear-gradient(135deg, #10b981, #059669)', boxShadow: 'none' }} disabled={updatingId === o.id}>
                              ✓ Confirm
                            </button>
                            <button onClick={() => handleCancel(o.id)} className="btn-danger" style={{ padding: '6px 12px', fontSize: 12 }} disabled={updatingId === o.id}>
                              ✕ Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Details inline modal popup */}
      {selectedOrder && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card fade-in" style={{ width: '100%', maxWidth: 580, padding: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Order Details</h2>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>ID: {selectedOrder.id}</div>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="btn-secondary" style={{ padding: '4px 10px', fontSize: 12 }}>✕ Close</button>
            </div>

            <div style={{ maxHeight: '50vh', overflowY: 'auto', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '16px 0', margin: '16px 0' }}>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Customer User ID: <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{selectedOrder.userId}</span>
              </div>
              {selectedOrder.notes && (
                <div style={{ padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
                  <strong>Notes:</strong> {selectedOrder.notes}
                </div>
              )}

              <h4 style={{ fontWeight: 600, marginBottom: 12, fontSize: 14 }}>ITEMS LIST ({selectedOrder.items?.length ?? 0})</h4>
              {selectedOrder.items?.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: 13 }}>
                  <div>
                    <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{item.productName}</span>
                    <span style={{ color: 'var(--text-muted)', marginLeft: 8 }}>฿{item.unitPrice.toLocaleString()} × {item.quantity}</span>
                  </div>
                  <div style={{ fontWeight: 600, color: 'var(--accent)' }}>฿{item.subtotal.toLocaleString()}</div>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, fontSize: 16, fontWeight: 800 }}>
                <span>Grand Total</span>
                <span style={{ color: 'var(--success)' }}>฿{selectedOrder.totalAmount.toLocaleString()}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              {selectedOrder.status === 'PENDING' && (
                <>
                  <button onClick={() => handleConfirm(selectedOrder.id)} className="btn-primary" style={{ background: 'linear-gradient(135deg, #10b981, #059669)', fontSize: 13 }} disabled={updatingId === selectedOrder.id}>
                    ✓ Confirm and Ship
                  </button>
                  <button onClick={() => handleCancel(selectedOrder.id)} className="btn-danger" style={{ fontSize: 13 }} disabled={updatingId === selectedOrder.id}>
                    ✕ Cancel Order
                  </button>
                </>
              )}
              <button onClick={() => setSelectedOrder(null)} className="btn-secondary" style={{ fontSize: 13 }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
