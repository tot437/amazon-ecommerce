import axios from 'axios';
import { products as catalogProducts } from './pages/data/products.js';

const rawBaseUrl = import.meta.env.VITE_API_URL || '';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
});

const CART_KEY = 'amazon_cart_v1';
const ORDERS_KEY = 'amazon_orders_v1';

export const DEFAULT_DELIVERY_OPTIONS = [
  { id: '1', deliveryDays: 7, priceCents: 0 },
  { id: '2', deliveryDays: 3, priceCents: 499 },
  { id: '3', deliveryDays: 1, priceCents: 999 },
];

export const DEFAULT_PRODUCTS = catalogProducts;

const productById = (id) =>
  catalogProducts.find((p) => p.id === id) || null;

const DEFAULT_CART = [
  {
    productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
    quantity: 2,
    deliveryOptionId: '1',
    product: productById('e43638ce-6aa0-4b85-b27f-e1d07eb678c6'),
  },
  {
    productId: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
    quantity: 1,
    deliveryOptionId: '2',
    product: productById('15b6fc6f-327a-4ec4-896f-486349e85a3d'),
  },
];

const DEFAULT_ORDERS = [
  {
    id: '27cba69d-4c3d-4098-b42d-ac7fa62b7664',
    orderTimeMs: 1723456800000,
    totalCostCents: 3506,
    products: [
      {
        productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
        quantity: 1,
        estimatedDeliveryTimeMs: 1723716000000,
        product: productById('e43638ce-6aa0-4b85-b27f-e1d07eb678c6'),
      },
      {
        productId: '83d4ca15-0f35-48f5-b7a3-1ea210004f2e',
        quantity: 2,
        estimatedDeliveryTimeMs: 1723456800000,
        product: productById('83d4ca15-0f35-48f5-b7a3-1ea210004f2e'),
      },
    ],
  },
  {
    id: 'b6b6c212-d30e-4d4a-805d-90b52ce6b37d',
    orderTimeMs: 1718013600000,
    totalCostCents: 4190,
    products: [
      {
        productId: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
        quantity: 2,
        estimatedDeliveryTimeMs: 1718618400000,
        product: productById('15b6fc6f-327a-4ec4-896f-486349e85a3d'),
      },
    ],
  },
];

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota/privacy errors
  }
}

function expandCartItems(items) {
  return items.map((item) => ({
    ...item,
    product: item.product || productById(item.productId) || {},
  }));
}

function expandOrders(orders) {
  return orders.map((order) => ({
    ...order,
    products: (order.products || []).map((op) => ({
      ...op,
      product: op.product || productById(op.productId) || {},
    })),
  }));
}

export async function getProducts() {
  if (!API_BASE_URL) {
    return DEFAULT_PRODUCTS;
  }
  try {
    const res = await api.get('/api/products');
    return Array.isArray(res.data) && res.data.length > 0
      ? res.data
      : DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export async function getDeliveryOptions() {
  if (!API_BASE_URL) {
    return DEFAULT_DELIVERY_OPTIONS;
  }
  try {
    const res = await api.get('/api/delivery-options', {
      params: { expand: 'estimatedDeliveryTime' },
    });
    return Array.isArray(res.data) && res.data.length > 0
      ? res.data
      : DEFAULT_DELIVERY_OPTIONS;
  } catch {
    return DEFAULT_DELIVERY_OPTIONS;
  }
}

export async function getCartItems() {
  if (!API_BASE_URL) {
    return expandCartItems(readStorage(CART_KEY, DEFAULT_CART));
  }
  try {
    const res = await api.get('/api/cart-items', {
      params: { expand: 'product' },
    });
    if (Array.isArray(res.data)) {
      writeStorage(CART_KEY, res.data);
      return expandCartItems(res.data);
    }
    return expandCartItems(readStorage(CART_KEY, DEFAULT_CART));
  } catch {
    return expandCartItems(readStorage(CART_KEY, DEFAULT_CART));
  }
}

export async function addCartItem(productId, quantity = 1, product = null) {
  const current = readStorage(CART_KEY, DEFAULT_CART);
  const exists = current.some((i) => i.productId === productId);
  const resolvedProduct = product || productById(productId);
  const next = exists
    ? current.map((i) =>
        i.productId === productId
          ? {
              ...i,
              quantity: i.quantity + quantity,
              product: i.product || resolvedProduct,
            }
          : i
      )
    : [
        ...current,
        {
          productId,
          quantity,
          deliveryOptionId: '1',
          ...(resolvedProduct ? { product: resolvedProduct } : {}),
        },
      ];
  writeStorage(CART_KEY, next);

  if (API_BASE_URL) {
    try {
      await api.post('/api/cart-items', { productId, quantity });
    } catch {
      // keep local state
    }
  }
  return expandCartItems(next);
}

export async function updateCartItem(productId, updates) {
  const current = readStorage(CART_KEY, DEFAULT_CART);
  const next = current.map((item) =>
    item.productId === productId ? { ...item, ...updates } : item
  );
  writeStorage(CART_KEY, next);

  if (API_BASE_URL) {
    try {
      await api.put(`/api/cart-items/${productId}`, updates);
    } catch {
      // keep local state
    }
  }
  return expandCartItems(next);
}

export async function removeCartItem(productId) {
  const current = readStorage(CART_KEY, DEFAULT_CART);
  const next = current.filter((item) => item.productId !== productId);
  writeStorage(CART_KEY, next);

  if (API_BASE_URL) {
    try {
      await api.delete(`/api/cart-items/${productId}`);
    } catch {
      // keep local state
    }
  }
  return expandCartItems(next);
}

export async function getOrders() {
  if (!API_BASE_URL) {
    return expandOrders(readStorage(ORDERS_KEY, DEFAULT_ORDERS));
  }
  try {
    const res = await api.get('/api/orders', { params: { expand: 'products' } });
    if (Array.isArray(res.data)) {
      writeStorage(ORDERS_KEY, res.data);
      return expandOrders(res.data);
    }
    return expandOrders(readStorage(ORDERS_KEY, DEFAULT_ORDERS));
  } catch {
    return expandOrders(readStorage(ORDERS_KEY, DEFAULT_ORDERS));
  }
}

export async function createOrder(cart, paymentSummary) {
  const now = Date.now();
  const newOrder = {
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `order-${now}`,
    orderTimeMs: now,
    totalCostCents: paymentSummary?.totalCostCents ?? 0,
    products: cart.map((item) => {
      const option =
        DEFAULT_DELIVERY_OPTIONS.find((o) => o.id === item.deliveryOptionId) ||
        DEFAULT_DELIVERY_OPTIONS[0];
      const estimatedDeliveryTimeMs =
        now + option.deliveryDays * 24 * 60 * 60 * 1000;
      return {
        productId: item.productId,
        quantity: item.quantity,
        estimatedDeliveryTimeMs,
        product: item.product || productById(item.productId) || {},
      };
    }),
  };

  if (API_BASE_URL) {
    try {
      await api.post('/api/orders', { cart, paymentSummary });
    } catch {
      // fall back to local storage order
    }
  }

  const currentOrders = readStorage(ORDERS_KEY, DEFAULT_ORDERS);
  writeStorage(ORDERS_KEY, [newOrder, ...currentOrders]);
  writeStorage(CART_KEY, []);
  return newOrder;
}

export async function updateOrderTracking(orderId, payload) {
  const orders = readStorage(ORDERS_KEY, DEFAULT_ORDERS).map((o) =>
    String(o.id) === String(orderId) ? { ...o, ...payload } : o
  );
  writeStorage(ORDERS_KEY, orders);
  return orders;
}
