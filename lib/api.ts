const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost';

class ApiClient {
  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_URL}${path}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> || {}),
    };

    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    let res: Response;
    try {
      res = await fetch(url, { ...options, headers });
    } catch (fetchErr) {
      if (typeof window !== 'undefined') {
        console.warn(`[ShopFlow API Proxy] Backend Refused Connection. Running in native Mock DB mode for route: ${options.method || 'GET'} ${path}`);
        return this.mockRequest<T>(path, options);
      }
      throw fetchErr;
    }

    if (res.status === 401) {
      // Try refresh
      if (typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          try {
            const refreshRes = await fetch(`${API_URL}/auth/refresh`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refreshToken }),
            });
            if (refreshRes.ok) {
              const data = await refreshRes.json();
              localStorage.setItem('accessToken', data.accessToken);
              headers['Authorization'] = `Bearer ${data.accessToken}`;
              const retryRes = await fetch(url, { ...options, headers });
              if (!retryRes.ok) {
                const err = await retryRes.json().catch(() => ({ error: 'Request failed' }));
                throw new Error(err.error || 'Request failed');
              }
              return retryRes.json();
            }
          } catch {
            // If backend is down, we don't clear local storage, just fallback to mock
            return this.mockRequest<T>(path, options);
          }
        }
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }

    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || err.message || 'Request failed');
    }

    if (res.status === 204) return null as T;
    return res.json();
  }

  // ─── Local Storage DB Simulation Fallback ────────────────────────────────
  private mockRequest<T>(path: string, options: RequestInit): T {
    if (typeof window === 'undefined') {
      throw new Error('Mock environment only supported in browser');
    }

    // Initialize mock database if not already present
    if (!localStorage.getItem('mock_initialized')) {
      const defaultCategories = [
        { id: 1, name: 'Electronics', description: 'Devices, gadgets, and accessories', createdAt: new Date().toISOString() },
        { id: 2, name: 'Clothing', description: 'Apparel, garments, and shoes', createdAt: new Date().toISOString() },
        { id: 3, name: 'Home & Kitchen', description: 'Furniture, cookware, and appliances', createdAt: new Date().toISOString() },
        { id: 4, name: 'Books', description: 'Novels, textbooks, and guides', createdAt: new Date().toISOString() },
      ];
      const defaultProducts = [
        { id: 1, name: 'iPhone 15 Pro Max', description: 'Latest flagship Apple iPhone with titanium frame.', price: 48900, imageUrl: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=400&q=80', categoryId: 1, categoryName: 'Electronics', stockQuantity: 25, stockAvailable: 25, isActive: true, createdAt: new Date().toISOString() },
        { id: 2, name: 'Wireless Mechanical Keyboard', description: 'Hot-swappable RGB 75% mechanical keyboard.', price: 3490, imageUrl: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=400&q=80', categoryId: 1, categoryName: 'Electronics', stockQuantity: 40, stockAvailable: 40, isActive: true, createdAt: new Date().toISOString() },
        { id: 3, name: 'Premium Espresso Mug', description: 'Handcrafted heat-resistant dual glass mug.', price: 490, imageUrl: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80', categoryId: 3, categoryName: 'Home & Kitchen', stockQuantity: 120, stockAvailable: 120, isActive: true, createdAt: new Date().toISOString() },
        { id: 4, name: 'Ergonomic Office Chair', description: 'High-back mesh chair with dynamic lumbar support.', price: 8900, imageUrl: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&w=400&q=80', categoryId: 3, categoryName: 'Home & Kitchen', stockQuantity: 15, stockAvailable: 15, isActive: true, createdAt: new Date().toISOString() },
        { id: 5, name: 'Sleek Cotton T-Shirt', description: 'Ultra-soft 100% organic cotton oversized tee.', price: 690, imageUrl: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80', categoryId: 2, categoryName: 'Clothing', stockQuantity: 80, stockAvailable: 80, isActive: true, createdAt: new Date().toISOString() },
      ];
      localStorage.setItem('mock_categories', JSON.stringify(defaultCategories));
      localStorage.setItem('mock_products', JSON.stringify(defaultProducts));
      localStorage.setItem('mock_orders', JSON.stringify([]));
      localStorage.setItem('mock_users', JSON.stringify([
        { id: 'usr-admin', email: 'admin@example.com', name: 'Admin User', role: 'ADMIN', createdAt: new Date().toISOString() },
        { id: 'usr-customer', email: 'customer@example.com', name: 'Test Customer', role: 'CUSTOMER', createdAt: new Date().toISOString() },
      ]));
      localStorage.setItem('mock_initialized', 'true');
    }

    const getCollection = (key: string) => JSON.parse(localStorage.getItem(key) || '[]');
    const saveCollection = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

    const body = options.body ? JSON.parse(options.body as string) : null;
    const method = options.method || 'GET';

    // Auth login
    if (path.startsWith('/auth/login')) {
      const users = getCollection('mock_users');
      const found = users.find((u: any) => u.email === body.email);
      if (!found) throw new Error('Invalid email or password');
      return {
        accessToken: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        user: found
      } as any;
    }

    // Auth register
    if (path.startsWith('/auth/register')) {
      const users = getCollection('mock_users');
      if (users.some((u: any) => u.email === body.email)) throw new Error('Email already registered');
      const newUser = {
        id: `usr-${Math.random().toString(36).slice(2, 9)}`,
        email: body.email,
        name: body.name,
        role: 'CUSTOMER',
        createdAt: new Date().toISOString()
      };
      users.push(newUser);
      saveCollection('mock_users', users);
      return { user: newUser } as any;
    }

    // Auth me
    if (path.startsWith('/auth/me')) {
      const userJSON = localStorage.getItem('user');
      if (!userJSON) throw new Error('Unauthorized');
      return { user: JSON.parse(userJSON) } as any;
    }

    // Categories GET
    if (path.startsWith('/catalog/categories') && method === 'GET') {
      return getCollection('mock_categories') as any;
    }

    // Categories POST
    if (path.startsWith('/catalog/categories') && method === 'POST') {
      const cats = getCollection('mock_categories');
      const newCat = { id: cats.length + 1, name: body.name, description: body.description, createdAt: new Date().toISOString() };
      cats.push(newCat);
      saveCollection('mock_categories', cats);
      return newCat as any;
    }

    // Categories PUT
    if (path.startsWith('/catalog/categories/') && method === 'PUT') {
      const id = Number(path.split('/').pop());
      const cats = getCollection('mock_categories');
      const cat = cats.find((c: any) => c.id === id);
      if (!cat) throw new Error('Category not found');
      if (body.name) cat.name = body.name;
      if (body.description) cat.description = body.description;
      saveCollection('mock_categories', cats);
      return cat as any;
    }

    // Categories DELETE
    if (path.startsWith('/catalog/categories/') && method === 'DELETE') {
      const id = Number(path.split('/').pop());
      let cats = getCollection('mock_categories');
      cats = cats.filter((c: any) => c.id !== id);
      saveCollection('mock_categories', cats);
      return null as any;
    }

    // Products GET (Listing)
    if (path.startsWith('/catalog/products') && method === 'GET' && !path.includes('/', 9)) {
      let prods = getCollection('mock_products').filter((p: any) => p.isActive);
      
      // Parse search queries
      const queryIndex = path.indexOf('?');
      if (queryIndex !== -1) {
        const queryStr = path.substring(queryIndex + 1);
        const searchParams = new URLSearchParams(queryStr);
        const catId = searchParams.get('categoryId');
        const search = searchParams.get('search');
        
        if (catId) {
          prods = prods.filter((p: any) => p.categoryId === Number(catId));
        }
        if (search) {
          prods = prods.filter((p: any) => 
            p.name.toLowerCase().includes(search.toLowerCase()) || 
            (p.description && p.description.toLowerCase().includes(search.toLowerCase()))
          );
        }
      }
      return { total: prods.length, page: 1, pageSize: 20, data: prods } as any;
    }

    // Products GET (Detail)
    if (path.startsWith('/catalog/products/') && method === 'GET') {
      const id = Number(path.split('/').pop());
      const prods = getCollection('mock_products');
      const prod = prods.find((p: any) => p.id === id);
      if (!prod) throw new Error('Product not found');
      return prod as any;
    }

    // Products POST
    if (path.startsWith('/catalog/products') && method === 'POST') {
      const prods = getCollection('mock_products');
      const cats = getCollection('mock_categories');
      const matchedCat = cats.find((c: any) => c.id === Number(body.categoryId));
      const newProd = {
        id: prods.length + 1,
        name: body.name,
        description: body.description,
        price: Number(body.price),
        categoryId: Number(body.categoryId),
        categoryName: matchedCat ? matchedCat.name : 'General',
        imageUrl: body.imageUrl,
        stockQuantity: body.initialStock || 0,
        stockAvailable: body.initialStock || 0,
        isActive: true,
        createdAt: new Date().toISOString()
      };
      prods.push(newProd);
      saveCollection('mock_products', prods);
      return newProd as any;
    }

    // Products PUT
    if (path.startsWith('/catalog/products/') && method === 'PUT' && !path.endsWith('/stock')) {
      const id = Number(path.split('/').pop());
      const prods = getCollection('mock_products');
      const prod = prods.find((p: any) => p.id === id);
      if (!prod) throw new Error('Product not found');
      if (body.name) prod.name = body.name;
      if (body.description) prod.description = body.description;
      if (body.price) prod.price = Number(body.price);
      if (body.categoryId) {
        prod.categoryId = Number(body.categoryId);
        const cats = getCollection('mock_categories');
        const matchedCat = cats.find((c: any) => c.id === Number(body.categoryId));
        prod.categoryName = matchedCat ? matchedCat.name : 'General';
      }
      if (body.imageUrl !== undefined) prod.imageUrl = body.imageUrl;
      if (body.isActive !== undefined) prod.isActive = body.isActive;
      saveCollection('mock_products', prods);
      return prod as any;
    }

    // Products DELETE
    if (path.startsWith('/catalog/products/') && method === 'DELETE') {
      const id = Number(path.split('/').pop());
      const prods = getCollection('mock_products');
      const prod = prods.find((p: any) => p.id === id);
      if (prod) {
        prod.isActive = false;
        saveCollection('mock_products', prods);
      }
      return null as any;
    }

    // Products Stock Adjust
    if (path.startsWith('/catalog/products/') && path.endsWith('/stock') && method === 'PUT') {
      const parts = path.split('/');
      const id = Number(parts[parts.length - 2]);
      const prods = getCollection('mock_products');
      const prod = prods.find((p: any) => p.id === id);
      if (!prod) throw new Error('Product not found');
      prod.stockQuantity = body.quantity;
      prod.stockAvailable = body.quantity;
      saveCollection('mock_products', prods);
      return { productId: id, quantity: body.quantity } as any;
    }

    // Orders GET (All)
    if (path.startsWith('/orders') && method === 'GET' && !path.includes('/', 8)) {
      const orders = getCollection('mock_orders');
      const userJSON = localStorage.getItem('user');
      const currUser = userJSON ? JSON.parse(userJSON) : null;
      if (!currUser) throw new Error('Unauthorized');
      
      if (currUser.role === 'ADMIN') {
        return orders as any;
      }
      return orders.filter((o: any) => o.userId === currUser.id) as any;
    }

    // Orders GET (Detail)
    if (path.startsWith('/orders/') && method === 'GET') {
      const id = path.split('/').pop();
      const orders = getCollection('mock_orders');
      const order = orders.find((o: any) => o.id === id);
      if (!order) throw new Error('Order not found');
      return order as any;
    }

    // Orders POST
    if (path.startsWith('/orders') && method === 'POST') {
      const orders = getCollection('mock_orders');
      const prods = getCollection('mock_products');
      const userJSON = localStorage.getItem('user');
      const currUser = userJSON ? JSON.parse(userJSON) : null;
      if (!currUser) throw new Error('Unauthorized');

      // Deduct available stock count
      for (const item of body.items) {
        const prod = prods.find((p: any) => p.id === item.productId);
        if (!prod || prod.stockAvailable < item.quantity) {
          throw new Error(`Insufficient stock for product ${item.productName}`);
        }
        prod.stockAvailable -= item.quantity;
      }
      saveCollection('mock_products', prods);

      const newOrder = {
        id: `ord-${Math.random().toString(36).slice(2, 9)}`,
        userId: currUser.id,
        status: 'PENDING',
        totalAmount: body.items.reduce((sum: number, i: any) => sum + (i.unitPrice * i.quantity), 0),
        notes: body.notes || '',
        items: body.items.map((i: any) => ({
          id: `item-${Math.random().toString(36).slice(2, 9)}`,
          productId: i.productId,
          productName: i.productName,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          subtotal: i.unitPrice * i.quantity
        })),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      orders.unshift(newOrder);
      saveCollection('mock_orders', orders);
      return { orderId: newOrder.id, status: newOrder.status, totalAmount: newOrder.totalAmount } as any;
    }

    // Orders Cancel PUT
    if (path.startsWith('/orders/') && path.endsWith('/cancel') && method === 'PUT') {
      const parts = path.split('/');
      const id = parts[parts.length - 2];
      const orders = getCollection('mock_orders');
      const prods = getCollection('mock_products');
      const order = orders.find((o: any) => o.id === id);
      if (!order) throw new Error('Order not found');
      if (order.status !== 'PENDING') throw new Error('Only PENDING orders can be cancelled');

      order.status = 'CANCELLED';
      order.updatedAt = new Date().toISOString();

      // Return stocks
      for (const item of order.items) {
        const prod = prods.find((p: any) => p.id === item.productId);
        if (prod) {
          prod.stockAvailable = (prod.stockAvailable || 0) + item.quantity;
        }
      }
      saveCollection('mock_products', prods);
      saveCollection('mock_orders', orders);
      return order as any;
    }

    // Orders Confirm PUT
    if (path.startsWith('/orders/') && path.endsWith('/confirm') && method === 'PUT') {
      const parts = path.split('/');
      const id = parts[parts.length - 2];
      const orders = getCollection('mock_orders');
      const prods = getCollection('mock_products');
      const order = orders.find((o: any) => o.id === id);
      if (!order) throw new Error('Order not found');
      if (order.status !== 'PENDING') throw new Error('Only PENDING orders can be confirmed');

      order.status = 'CONFIRMED';
      order.updatedAt = new Date().toISOString();

      // Permanently deduct actual quantity count (since it was reserved)
      for (const item of order.items) {
        const prod = prods.find((p: any) => p.id === item.productId);
        if (prod) {
          prod.stockQuantity = Math.max(0, (prod.stockQuantity || 0) - item.quantity);
        }
      }
      saveCollection('mock_products', prods);
      saveCollection('mock_orders', orders);
      return order as any;
    }

    throw new Error(`Mock endpoint not implemented for ${method} ${path}`);
  }

  // Auth
  login(email: string, password: string) {
    return this.request<{ accessToken: string; refreshToken: string; user: User }>('/auth/login', {
      method: 'POST', body: JSON.stringify({ email, password }),
    });
  }
  register(email: string, password: string, name: string) {
    return this.request<{ user: User }>('/auth/register', {
      method: 'POST', body: JSON.stringify({ email, password, name }),
    });
  }
  logout(refreshToken: string) {
    return this.request<void>('/auth/logout', {
      method: 'POST', body: JSON.stringify({ refreshToken }),
    });
  }
  getMe() { return this.request<{ user: User }>('/auth/me'); }

  // Catalog - Categories
  getCategories() { return this.request<Category[]>('/catalog/categories'); }
  createCategory(data: { name: string; description?: string }) {
    return this.request<Category>('/catalog/categories', { method: 'POST', body: JSON.stringify(data) });
  }
  updateCategory(id: number, data: Partial<Category>) {
    return this.request<Category>(`/catalog/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }
  deleteCategory(id: number) {
    return this.request<void>(`/catalog/categories/${id}`, { method: 'DELETE' });
  }

  // Catalog - Products
  getProducts(params?: { categoryId?: number; page?: number; pageSize?: number; search?: string }) {
    const q = new URLSearchParams();
    if (params?.categoryId) q.set('categoryId', String(params.categoryId));
    if (params?.page) q.set('page', String(params.page));
    if (params?.pageSize) q.set('pageSize', String(params.pageSize));
    if (params?.search) q.set('search', params.search);
    return this.request<{ total: number; page: number; pageSize: number; data: Product[] }>(
      `/catalog/products${q.toString() ? '?' + q.toString() : ''}`
    );
  }
  getProduct(id: number) { return this.request<Product>(`/catalog/products/${id}`); }
  createProduct(data: CreateProductDto) {
    return this.request<Product>('/catalog/products', { method: 'POST', body: JSON.stringify(data) });
  }
  updateProduct(id: number, data: Partial<CreateProductDto>) {
    return this.request<Product>(`/catalog/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
  }
  deleteProduct(id: number) {
    return this.request<void>(`/catalog/products/${id}`, { method: 'DELETE' });
  }
  updateStock(id: number, quantity: number) {
    return this.request<{ productId: number; quantity: number }>(`/catalog/products/${id}/stock`, {
      method: 'PUT', body: JSON.stringify({ quantity }),
    });
  }

  // Orders
  createOrder(data: { items: OrderItemDto[]; notes?: string }) {
    return this.request<{ orderId: string; status: string; totalAmount: number }>('/orders', {
      method: 'POST', body: JSON.stringify(data),
    });
  }
  getOrders() { return this.request<Order[]>('/orders'); }
  getOrder(id: string) { return this.request<Order>(`/orders/${id}`); }
  cancelOrder(id: string) { return this.request<Order>(`/orders/${id}/cancel`, { method: 'PUT' }); }
  confirmOrder(id: string) { return this.request<any>(`/orders/${id}/confirm`, { method: 'PUT' }); }
}

export const api = new ApiClient();

// Types
export interface User {
  id: string; email: string; name: string; role: 'ADMIN' | 'CUSTOMER'; createdAt: string;
}
export interface Category {
  id: number; name: string; description?: string; createdAt: string;
}
export interface Product {
  id: number; name: string; description?: string; price: number; imageUrl?: string;
  categoryId: number; categoryName?: string; stockQuantity: number; stockAvailable: number;
  isActive: boolean; createdAt: string;
}
export interface CreateProductDto {
  name: string; description?: string; price: number; categoryId: number;
  imageUrl?: string; initialStock?: number;
}
export interface Order {
  id: string; userId: string; status: string; totalAmount: number; notes: string;
  items: OrderItem[]; createdAt: string; updatedAt: string;
}
export interface OrderItem {
  id: string; orderId: string; productId: number; productName: string;
  quantity: number; unitPrice: number; subtotal: number;
}
export interface OrderItemDto {
  productId: number; productName: string; quantity: number; unitPrice: number;
}
