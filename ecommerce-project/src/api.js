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
