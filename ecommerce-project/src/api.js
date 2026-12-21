import axios from 'axios';

const rawBaseUrl = import.meta.env.VITE_API_URL || '';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
});

const STORAGE_KEY = 'amazon_ecommerce_cart_v1';

const DEFAULT_DELIVERY_OPTIONS = [
  { id: '1', deliveryDays: 7, priceCents: 0 },
  { id: '2', deliveryDays: 3, priceCents: 499 },
  { id: '3', deliveryDays: 1, priceCents: 999 },
];

const DEFAULT_CART_ITEMS = [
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
  {
    productId: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
    quantity: 1,
    deliveryOptionId: '2',
    product: {
      id: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
      name: 'Intermediate Size Basketball',
      priceCents: 2095,
      image: 'images/products/intermediate-composite-basketball.jpg',
    },
  },
];

const ORDERS_STORAGE_KEY = 'amazon_ecommerce_orders_v1';

const DEFAULT_PRODUCTS = [
  {
    id: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
    name: 'Black and Gray Athletic Cotton Socks - 6 Pairs',
    image: 'images/products/athletic-cotton-socks-6-pairs.jpg',
    rating: { stars: 4.5, count: 87 },
    priceCents: 1090,
  },
  {
    id: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
    name: 'Intermediate Size Basketball',
    image: 'images/products/intermediate-composite-basketball.jpg',
    rating: { stars: 4, count: 127 },
    priceCents: 2095,
  },
  {
    id: '83d4ca15-0f35-48f5-b7a3-1ea210004f2e',
    name: 'Adults Plain Cotton T-Shirt - 2 Pack',
    image: 'images/products/adults-plain-cotton-t-shirt-2-pack.jpg',
    rating: { stars: 4.5, count: 56 },
    priceCents: 799,
  },
];

const DEFAULT_ORDERS = [
  {
    id: 'order-1001',
    orderTimeMs: Date.now() - 86400000 * 2,
    totalCostCents: 3590,
    status: 'Preparing',
    products: [
      {
        productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
        name: 'Black and Gray Athletic Cotton Socks - 6 Pairs',
        image: 'images/products/athletic-cotton-socks-6-pairs.jpg',
        quantity: 2,
        estimatedDeliveryTimeMs: Date.now() + 86400000 * 3,
      },
    ],
  },
];

function readOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(DEFAULT_ORDERS));
      return DEFAULT_ORDERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_ORDERS;
  } catch {
    return DEFAULT_ORDERS;
  }
}

export async function getProducts() {
  if (!API_BASE_URL) return DEFAULT_PRODUCTS;
  try {
    const res = await api.get('/api/products');
    return Array.isArray(res.data) ? res.data : DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export async function getOrders() {
  if (!API_BASE_URL) return readOrders();
  try {
    const res = await api.get('/api/orders', { params: { expand: 'products' } });
    return Array.isArray(res.data) ? res.data : readOrders();
  } catch {
    return readOrders();
  }
}

export async function updateOrderTracking(orderId, payload) {
  const orders = readOrders().map((order) =>
    order.id === orderId ? { ...order, ...payload } : order
  );
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage errors
  }

  if (API_BASE_URL) {
    try {
      await api.patch(`/api/orders/${orderId}/tracking`, payload);
    } catch {
      // keep local state
    }
  }
  return orders;
}


function readLocalCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CART_ITEMS));
      return DEFAULT_CART_ITEMS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_CART_ITEMS;
  } catch {
    return DEFAULT_CART_ITEMS;
  }
}

function writeLocalCart(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // تجاهل أخطاء التخزين في أوضاع التصفح المقيدة
  }
}

export async function getCartItems() {
  if (!API_BASE_URL) {
    return readLocalCart();
  }

  try {
    const res = await api.get('/api/cart-items', {
      params: { expand: 'product' },
    });
    if (Array.isArray(res.data)) {
      writeLocalCart(res.data);
      return res.data;
    }
    return readLocalCart();
  } catch {
    return readLocalCart();
  }
}

export async function addCartItem(productId, quantity = 1, product = null) {
  const current = readLocalCart();
  const existing = current.find((item) => item.productId === productId);

  const nextCart = existing
    ? current.map((item) =>
      item.productId === productId
        ? { ...item, quantity: item.quantity + quantity }
        : item
    )
    : [
      ...current,
      {
        productId,
        quantity,
        deliveryOptionId: '1',
        ...(product ? { product } : {}),
      },
    ];

  writeLocalCart(nextCart);

  if (API_BASE_URL) {
    try {
      await api.post('/api/cart-items', { productId, quantity });
    } catch {
      // الاحتفاظ بالحالة المحلية عند تعذر الوصول للسيرفر
    }
  }

  return nextCart;
}

export async function updateCartDeliveryOption(productId, deliveryOptionId) {
  const nextCart = readLocalCart().map((item) =>
    item.productId === productId ? { ...item, deliveryOptionId } : item
  );
  writeLocalCart(nextCart);

  if (API_BASE_URL) {
    try {
      await api.put(`/api/cart-items/${productId}`, { deliveryOptionId });
    } catch {
      // الاحتفاظ بالتحديث المحلي
    }
  }

  return nextCart;
}

export async function removeCartItem(productId) {
  const nextCart = readLocalCart().filter((item) => item.productId !== productId);
  writeLocalCart(nextCart);

  if (API_BASE_URL) {
    try {
      await api.delete(`/api/cart-items/${productId}`);
    } catch {
      // الاحتفاظ بالحذف المحلي
    }
  }

  return nextCart;
}

export { DEFAULT_DELIVERY_OPTIONS };
