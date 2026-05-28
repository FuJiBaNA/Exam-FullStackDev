'use client';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function AdminPage() {
  const { user, loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      router.push('/');
    }
  }, [user, loading, isAdmin, router]);

  if (loading || !user || !isAdmin) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}>
        <div className="spinner" style={{ width: 48, height: 48 }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', padding: '0 24px' }}>
      <div style={{ textAlign: 'center', marginBottom: 48 }} className="fade-in">
        <span style={{ fontSize: 64 }}>⚙️</span>
        <h1 style={{ fontSize: 36, fontWeight: 800, marginTop: 16, marginBottom: 8 }} className="gradient-text">
          Admin Dashboard
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 16 }}>
          Manage products, categories, inventory, and order fulfillments.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }} className="fade-in">
        {/* Manage Products Card */}
        <Link href="/admin/products" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ padding: 32, height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span style={{ fontSize: 40 }}>📦</span>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>Products</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, flexGrow: 1 }}>
              Add, edit, delete catalog products, and instantly update stock availability.
            </p>
            <span style={{ color: 'var(--accent)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Manage →
            </span>
          </div>
        </Link>

        {/* Manage Categories Card */}
        <Link href="/admin/categories" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ padding: 32, height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span style={{ fontSize: 40 }}>🏷️</span>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>Categories</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, flexGrow: 1 }}>
              Organize products by creating, editing, and archiving product collections.
            </p>
            <span style={{ color: 'var(--accent)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Manage →
            </span>
          </div>
        </Link>

        {/* Manage Orders Card */}
        <Link href="/admin/orders" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ padding: 32, height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span style={{ fontSize: 40 }}>📋</span>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>Orders</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, flexGrow: 1 }}>
              View customer orders across the platform, and confirm stock reservations.
            </p>
            <span style={{ color: 'var(--accent)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              Manage →
            </span>
          </div>
        </Link>
      </div>
    </div>
  );
}
