import { Link, useSearchParams } from "react-router";
import { getOrders, updateOrderTracking } from '../../api';
import { Header } from "../components/Header.jsx";

import dayjs from 'dayjs';
import { useState, useEffect } from 'react';
import './TrackingPage.css';

const STAGES = [
  { key: 'preparing', label: 'Preparing', progress: 15 },
  { key: 'shipped', label: 'Shipped', progress: 55 },
  { key: 'delivered', label: 'Delivered', progress: 100 }
];

function getAutoProgress(orderTimeMs, estimatedDeliveryTimeMs) {
  const now = Date.now();
  const total = estimatedDeliveryTimeMs - orderTimeMs;
  if (!total || total <= 0) return 50;
  const pct = Math.round(((now - orderTimeMs) / total) * 100);
  return Math.max(10, Math.min(100, pct));
}

export function TrackingPage({ cart }) {
  const [params] = useSearchParams();
  const orderId = params.get('orderId');
  const productId = params.get('productId');

  const [trackingData, setTrackingData] = useState(null);
  const [progress, setProgress] = useState(50);

  useEffect(() => {
    const storageKey = `tracking_${orderId}_${productId}`;

    getOrders()
      .then((orders) => {
        const order = orders.find((o) => String(o.id) === String(orderId));
        const orderProduct = order?.products?.find(
          (p) => String(p.product?.id ?? p.productId) === String(productId)
        );

        if (order && orderProduct) {
          setTrackingData({ order, orderProduct });
          const savedProgress = localStorage.getItem(storageKey);
          setProgress(
            savedProgress !== null
              ? Number(savedProgress)
              : getAutoProgress(order.orderTimeMs, orderProduct.estimatedDeliveryTimeMs)
          );
          return;
        }

        const savedItem = localStorage.getItem('selectedTrackingItem');
        if (savedItem) {
          const parsed = JSON.parse(savedItem);
          setTrackingData(parsed);
          const savedProgress = localStorage.getItem(storageKey);
          setProgress(savedProgress !== null ? Number(savedProgress) : 50);
        }
      })
      .catch(() => {
        const savedItem = localStorage.getItem('selectedTrackingItem');
        if (savedItem) {
          const parsed = JSON.parse(savedItem);
          setTrackingData(parsed);
          const savedProgress = localStorage.getItem(storageKey);
          setProgress(savedProgress !== null ? Number(savedProgress) : 50);
        }
      });
  }, [orderId, productId]);

  function handleStageChange(nextProgress, stageKey) {
    setProgress(nextProgress);
    const storageKey = `tracking_${orderId}_${productId}`;
    localStorage.setItem(storageKey, String(nextProgress));

    updateOrderTracking(orderId, {
      productId,
      status: stageKey,
      progress: nextProgress
    }).catch(() => { });
  }

  if (!trackingData) {
    return (
      <>
        <title>Tracking</title>
        <Header cart={cart} />
        <main className="tracking-page">
          <Link className="back-to-orders-link link-primary" to="/orders">
            View all orders
          </Link>
          <div className="delivery-date">No tracking data found.</div>
        </main>
      </>
    );
  }

  const { order, orderProduct } = trackingData;
  const isPreparing = progress < 50;
  const isShipped = progress >= 50 && progress < 100;
  const isDelivered = progress >= 100;

  return (
    <>
      <title>Tracking</title>
      <Header cart={cart} />

      <main className="tracking-page">
        <Link className="back-to-orders-link link-primary" to="/orders">
          View all orders
        </Link>

        <div className="delivery-date">
          {isDelivered ? 'Delivered on ' : 'Arriving on '}
          {dayjs(orderProduct.estimatedDeliveryTimeMs).format('dddd, MMMM D')}
        </div>

        <div className="product-info">{orderProduct.product.name}</div>
        <div className="product-info">Quantity: {orderProduct.quantity}</div>
        <div className="product-info">Order ID: {order.id}</div>

        <img
          className="product-image"
          src={orderProduct.product.image}
          alt={orderProduct.product.name}
        />

        <div className="progress-labels-container">
          <div className={`progress-label ${isPreparing ? 'current-status' : ''}`}>
            Preparing
          </div>
          <div className={`progress-label ${isShipped ? 'current-status' : ''}`}>
            Shipped
          </div>
          <div className={`progress-label ${isDelivered ? 'current-status' : ''}`}>
            Delivered
          </div>
        </div>

        <div className="progress-bar-container">
          <div
            className="progress-bar"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="tracking-actions">
          {STAGES.map((stage) => (
            <button
              key={stage.key}
              type="button"
              className="button-secondary"
              onClick={() => handleStageChange(stage.progress, stage.key)}
            >
              {stage.label}
            </button>
          ))}
        </div>
      </main>
    </>
  );
}

