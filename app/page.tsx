'use client';
import { useState, useEffect } from 'react';
import { api, Product, Category } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import Link from 'next/link';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const { addItem } = useCart();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts({ categoryId: selectedCategory, page, pageSize: 12, search: search || undefined });
      setProducts(res.data);
      setTotal(res.total);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => { fetchProducts(); }, [selectedCategory, page]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '40px 24px' }}>
      {/* Hero */}
      <div className="fade-in" style={{ textAlign: 'center', marginBottom: 48 }}>
        <h1 style={{ fontSize: 48, fontWeight: 800, marginBottom: 16 }}>
          Discover <span className="gradient-text">Amazing</span> Products
        </h1>
        <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 32 }}>
          Shop from our curated collection of premium products
        </p>

        {/* Search */}
        <form onSubmit={handleSearch} style={{ display: 'flex', maxWidth: 500, margin: '0 auto', gap: 12 }}>
          <input
            className="input-field"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>Search</button>
        </form>
      </div>

      {/* Categories Filter */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
        <button
          onClick={() => { setSelectedCategory(undefined); setPage(1); }}
          style={{
            padding: '8px 18px', borderRadius: 20, border: '1px solid',
            borderColor: !selectedCategory ? 'var(--accent)' : 'var(--border)',
            background: !selectedCategory ? 'var(--accent-light)' : 'transparent',
            color: !selectedCategory ? 'var(--accent)' : 'var(--text-secondary)',
            cursor: 'pointer', fontSize: 14, fontWeight: 500, transition: 'all 0.2s',
          }}
        >All</button>
        {categories.map(cat => (
          <button key={cat.id}
            onClick={() => { setSelectedCategory(cat.id); setPage(1); }}
            style={{
              padding: '8px 18px', borderRadius: 20, border: '1px solid',
              borderColor: selectedCategory === cat.id ? 'var(--accent)' : 'var(--border)',
              background: selectedCategory === cat.id ? 'var(--accent-light)' : 'transparent',
              color: selectedCategory === cat.id ? 'var(--accent)' : 'var(--text-secondary)',
              cursor: 'pointer', fontSize: 14, fontWeight: 500, transition: 'all 0.2s',
            }}
          >{cat.name}</button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
          <div className="spinner" style={{ width: 48, height: 48 }} />
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 80, color: 'var(--text-muted)' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <p>No products found</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
          {products.map(product => (
            <div key={product.id} className="glass-card" style={{ overflow: 'hidden', cursor: 'pointer' }}>
              {/* Image */}
              <div style={{ height: 200, background: 'linear-gradient(135deg, #1e2a40, #2a3a55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: 64 }}>📦</span>
                )}
              </div>

              <div style={{ padding: 20 }}>
                <div style={{ marginBottom: 8 }}>
                  <span className="badge badge-accent" style={{ fontSize: 11, marginBottom: 8, display: 'inline-block' }}>{product.categoryName}</span>
                </div>
                <Link href={`/products/${product.id}`} style={{ textDecoration: 'none' }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8, lineHeight: 1.4 }}>{product.name}</h3>
                </Link>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16, lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                  {product.description || 'No description'}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>฿{product.price.toLocaleString()}</span>
                  <span className={`badge ${product.stockAvailable > 0 ? 'badge-success' : 'badge-danger'}`}>
                    {product.stockAvailable > 0 ? `${product.stockAvailable} in stock` : 'Out of stock'}
                  </span>
                </div>

                <button
                  className="btn-primary"
                  style={{ width: '100%' }}
                  disabled={product.stockAvailable === 0}
                  onClick={() => { addItem(product); }}
                >
                  {product.stockAvailable === 0 ? 'Out of Stock' : '+ Add to Cart'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 12 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 40 }}>
          {Array.from({ length: Math.ceil(total / 12) }, (_, i) => (
            <button key={i+1} onClick={() => setPage(i+1)}
              style={{
                width: 40, height: 40, borderRadius: 8, border: '1px solid',
                borderColor: page === i+1 ? 'var(--accent)' : 'var(--border)',
                background: page === i+1 ? 'var(--accent)' : 'transparent',
                color: page === i+1 ? 'white' : 'var(--text-secondary)',
                cursor: 'pointer', fontWeight: 600,
              }}
            >{i+1}</button>
          ))}
        </div>
      )}
    </div>
  );
}
