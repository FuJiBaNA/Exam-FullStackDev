'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api, Product, Category } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminProductsPage() {
  const { user, loading: authLoading, isAdmin } = useAuth();
  const router = useRouter();

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal / Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form input fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [imageUrl, setImageUrl] = useState('');
  const [initialStock, setInitialStock] = useState(0);
  const [stockEditId, setStockEditId] = useState<number | null>(null);
  const [stockQty, setStockQty] = useState(0);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      router.push('/');
      return;
    }
    if (!authLoading && user && isAdmin) {
      loadData();
    }
  }, [user, authLoading, isAdmin, router]);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const prodRes = await api.getProducts({ pageSize: 100 });
      setProducts(prodRes.data || []);
      const catRes = await api.getCategories();
      setCategories(catRes || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load catalog data');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice(0);
    setCategoryId(categories[0]?.id || '');
    setImageUrl('');
    setInitialStock(0);
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name || '');
    setDescription(p.description || '');
    setPrice(p.price || 0);
    setCategoryId(p.categoryId || '');
    setImageUrl(p.imageUrl || '');
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!categoryId) {
      setError('Please select a category');
      return;
    }

    try {
      if (editingProduct) {
        // Edit existing
        await api.updateProduct(editingProduct.id, {
          name,
          description,
          price: Number(price),
          categoryId: Number(categoryId),
          imageUrl,
        });
        setSuccess('Product updated successfully!');
      } else {
        // Create new
        await api.createProduct({
          name,
          description,
          price: Number(price),
          categoryId: Number(categoryId),
          imageUrl,
          initialStock: Number(initialStock),
        });
        setSuccess('Product created successfully!');
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Save failed');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to archive this product?')) return;
    setError('');
    setSuccess('');
    try {
      await api.deleteProduct(id);
      setSuccess('Product archived successfully!');
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to archive product');
    }
  };

  const handleStockUpdate = async (productId: number) => {
    setError('');
    setSuccess('');
    try {
      await api.updateStock(productId, stockQty);
      setSuccess('Stock inventory updated!');
      setStockEditId(null);
      loadData();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update stock');
    }
  };

  if (authLoading || loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}>
        <div className="spinner" style={{ width: 48, height: 48 }} />
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '40px auto', padding: '0 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }} className="fade-in">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <Link href="/admin" className="btn-secondary" style={{ padding: '6px 12px', fontSize: 13 }}>← Dashboard</Link>
            <h1 style={{ fontSize: 28, fontWeight: 800 }}>Manage Products</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)' }}>View, add, edit, or archive products and stocks</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">
          ✚ Add Product
        </button>
      </div>

      {/* Success / Error Banners */}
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

      {/* Products Table */}
      <div className="glass-card fade-in" style={{ overflow: 'hidden' }}>
        {products.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
            No products found in the catalog. Create one to begin.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: 800 }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>PRODUCT</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>CATEGORY</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>PRICE</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13 }}>STOCK STATUS</th>
                  <th style={{ padding: '16px 24px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: 13, textAlign: 'right' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => {
                  const pName = p.name;
                  const pDesc = p.description;
                  const pPrice = p.price;
                  const pStockQty = p.stockQuantity ?? 0;
                  const pStockAvail = p.stockAvailable ?? 0;
                  const pCategory = p.categoryName || 'General';
                  const pActive = p.isActive ?? true;

                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', opacity: pActive ? 1 : 0.5 }}>
                      {/* Product Name & Description */}
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={pName} style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: 44, height: 44, borderRadius: 8, background: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📦</div>
                          )}
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{pName}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pDesc}</div>
                          </div>
                        </div>
                      </td>
                      {/* Category */}
                      <td style={{ padding: '16px 24px' }}>
                        <span className="badge badge-accent" style={{ background: 'rgba(99,102,241,0.08)', color: 'var(--accent)' }}>{pCategory}</span>
                      </td>
                      {/* Price */}
                      <td style={{ padding: '16px 24px', fontWeight: 600 }}>
                        ฿{pPrice.toLocaleString()}
                      </td>
                      {/* Stock Inventory Edit */}
                      <td style={{ padding: '16px 24px' }}>
                        {stockEditId === p.id ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <input type="number" className="input-field" style={{ width: 80, padding: '6px 10px' }} value={stockQty} onChange={e => setStockQty(Number(e.target.value))} min={0} />
                            <button onClick={() => handleStockUpdate(p.id)} className="btn-primary" style={{ padding: '6px 12px', fontSize: 12 }}>Save</button>
                            <button onClick={() => setStockEditId(null)} className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }}>Cancel</button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div>
                              <div style={{ fontSize: 14, fontWeight: 500 }}>Qty: {pStockQty}</div>
                              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avail: {pStockAvail}</div>
                            </div>
                            <button onClick={() => { setStockEditId(p.id); setStockQty(pStockQty); }} className="btn-secondary" style={{ padding: '4px 8px', fontSize: 11 }}>✏️ Adjust</button>
                          </div>
                        )}
                      </td>
                      {/* Action buttons */}
                      <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button onClick={() => openEditModal(p)} className="btn-secondary" style={{ padding: '8px 12px', fontSize: 13 }}>⚙️ Edit</button>
                          {pActive && (
                            <button onClick={() => handleDelete(p.id)} className="btn-danger" style={{ padding: '8px 12px', fontSize: 13 }}>Archive</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Inline Modal Overlay */}
      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-card fade-in" style={{ width: '100%', maxWidth: 520, padding: 32, maxHeight: '90vh', overflowY: 'auto' }}>
            <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 20 }}>
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>Product Name</label>
                <input type="text" className="input-field" value={name} onChange={e => setName(e.target.value)} required />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>Description</label>
                <textarea className="input-field" rows={3} style={{ resize: 'vertical' }} value={description} onChange={e => setDescription(e.target.value)} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>Price (฿)</label>
                  <input type="number" className="input-field" value={price} onChange={e => setPrice(Number(e.target.value))} min={0} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>Category</label>
                  <select className="input-field" value={categoryId} onChange={e => setCategoryId(Number(e.target.value))} required>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>Image URL (Optional)</label>
                <input type="url" className="input-field" placeholder="https://example.com/image.jpg" value={imageUrl} onChange={e => setImageUrl(e.target.value)} />
              </div>

              {!editingProduct && (
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 500, marginBottom: 6, color: 'var(--text-secondary)' }}>Initial Inventory Stock</label>
                  <input type="number" className="input-field" value={initialStock} onChange={e => setInitialStock(Number(e.target.value))} min={0} />
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
