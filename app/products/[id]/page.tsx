'use client';
import { useState, useEffect } from 'react';
import { api, Product } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const router = useRouter();

  useEffect(() => {
    if (id) {
      api.getProduct(Number(id))
        .then(setProduct)
        .catch(() => router.push('/'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}>
        <div className="spinner" style={{ width: 48, height: 48 }} />
      </div>
    );
  }

  if (!product) return null;

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', padding: '0 24px' }}>
      <Link href="/" className="btn-secondary" style={{ padding: '8px 16px', marginBottom: 32, display: 'inline-flex' }}>
        ← Back to Products
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>
        {/* Image */}
        <div style={{ borderRadius: 16, overflow: 'hidden', background: 'var(--bg-card)', border: '1px solid var(--border)', aspectRatio: '1', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span style={{ fontSize: 120 }}>📦</span>
          )}
        </div>

        {/* Info */}
        <div className="fade-in">
          <span className="badge badge-accent" style={{ marginBottom: 16, display: 'inline-block' }}>{product.categoryName}</span>
          <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 16, lineHeight: 1.3 }}>{product.name}</h1>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 24 }}>{product.description || 'No description available.'}</p>

          <div style={{ fontSize: 36, fontWeight: 800, color: 'var(--accent)', marginBottom: 24 }}>
            ฿{product.price.toLocaleString()}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
            <span className={`badge ${product.stockAvailable > 0 ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: 14, padding: '6px 16px' }}>
              {product.stockAvailable > 0 ? `${product.stockAvailable} available` : 'Out of stock'}
            </span>
          </div>

          {/* Quantity */}
          {product.stockAvailable > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Quantity:</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 10, padding: '4px 8px' }}>
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', background: 'transparent', color: 'white', cursor: 'pointer', fontSize: 18 }}
                >-</button>
                <span style={{ fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stockAvailable, q + 1))}
                  style={{ width: 32, height: 32, borderRadius: 6, border: 'none', background: 'transparent', color: 'white', cursor: 'pointer', fontSize: 18 }}
                >+</button>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              className="btn-primary"
              onClick={handleAddToCart}
              disabled={product.stockAvailable === 0}
              style={{ flex: 1, padding: '14px', fontSize: 16, transition: 'all 0.2s' }}
            >
              {added ? '✓ Added to Cart!' : product.stockAvailable === 0 ? 'Out of Stock' : `+ Add ${qty > 1 ? `${qty}x ` : ''}to Cart`}
            </button>
            <Link href="/cart" className="btn-secondary" style={{ padding: '14px 20px' }}>View Cart</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
