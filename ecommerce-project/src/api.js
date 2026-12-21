import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_URL || '';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
});

const CART_KEY = 'amazon_cart_v1';
const ORDERS_KEY = 'amazon_orders_v1';

const DEFAULT_CART = [
  {
    productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
    quantity: 2,
    deliveryOptionId: '1',
    product: {
      id: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
      name: 'Black and Gray Athletic Cotton Socks - 6 Pairs',
      priceCents: 1090,
      image: 'images/products/athletic-cotton-socks-6-pairs.jpg',
    },
  },
];

const DEFAULT_DELIVERY_OPTIONS = [
  { id: '1', deliveryDays: 7, priceCents: 0 },
  { id: '2', deliveryDays: 3, priceCents: 499 },
  { id: '3', deliveryDays: 1, priceCents: 999 },
];

const DEFAULT_PRODUCTS = [
  {
    id: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
    name: 'Black and Gray Athletic Cotton Socks - 6 Pairs',
    image: 'images/products/athletic-cotton-socks-6-pairs.jpg',
    rating: { stars: 4.5, count: 87 },
    priceCents: 1090,
  },
];

const DEFAULT_ORDERS = [];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

api.interceptors.request.use((config) => {
  const url = config.url || '';
  const isApiPath = url.startsWith('/api/') || url.includes('/api/');

  if (isApiPath && !API_BASE_URL) {
    config.adapter = async () => {
      if (url.includes('/cart-items')) {
        return { data: readStorage(CART_KEY, DEFAULT_CART), status: 200, statusText: 'OK', headers: {}, config };
      }
      if (url.includes('/products')) {
        return { data: DEFAULT_PRODUCTS, status: 200, statusText: 'OK', headers: {}, config };
      }
      if (url.includes('/delivery-options')) {
        return { data: DEFAULT_DELIVERY_OPTIONS, status: 200, statusText: 'OK', headers: {}, config };
      }
      if (url.includes('/orders')) {
        return { data: readStorage(ORDERS_KEY, DEFAULT_ORDERS), status: 200, statusText: 'OK', headers: {}, config };
      }
      return { data: [], status: 200, statusText: 'OK', headers: {}, config };
    };
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    if (url.includes('/cart-items')) {
      return Promise.resolve({ data: readStorage(CART_KEY, DEFAULT_CART) });
    }
    if (url.includes('/products')) {
      return Promise.resolve({ data: DEFAULT_PRODUCTS });
    }
    if (url.includes('/delivery-options')) {
      return Promise.resolve({ data: DEFAULT_DELIVERY_OPTIONS });
    }
    if (url.includes('/orders')) {
      return Promise.resolve({ data: readStorage(ORDERS_KEY, DEFAULT_ORDERS) });
    }
    return Promise.reject(error);
  }
);

export async function getCartItems() {
  const res = await api.get('/api/cart-items', { params: { expand: 'product' } });
  const items = Array.isArray(res.data) ? res.data : DEFAULT_CART;
  writeStorage(CART_KEY, items);
  return items;
}

export async function addCartItem(productId, quantity = 1, product = null) {
  const current = readStorage(CART_KEY, DEFAULT_CART);
  const exists = current.some((i) => i.productId === productId);
  const next = exists
    ? current.map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i))
    : [...current, { productId, quantity, deliveryOptionId: '1', ...(product ? { product } : {}) }];
  writeStorage(CART_KEY, next);
  return next;
}

export async function getProducts() {
  const res = await api.get('/api/products');
  return Array.isArray(res.data) ? res.data : DEFAULT_PRODUCTS;
}

export async function getOrders() {
  const res = await api.get('/api/orders', { params: { expand: 'products' } });
  return Array.isArray(res.data) ? res.data : DEFAULT_ORDERS;
}

export async function updateOrderTracking(orderId, payload) {
  const orders = readStorage(ORDERS_KEY, DEFAULT_ORDERS).map((o) =>
    o.id === orderId ? { ...o, ...payload } : o
  );
  writeStorage(ORDERS_KEY, orders);
  return orders;
}

export { DEFAULT_DELIVERY_OPTIONS };

