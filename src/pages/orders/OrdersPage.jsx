import { Link } from 'react-router';
import { Header } from '../components/Header.jsx';
import axios from 'axios';
import dayjs from 'dayjs';
import { formatMony } from '../../utils/mony.js';

import { useState, useEffect, Fragment } from 'react';
import './OrdersPage.css';

export function OrdersPage({ cart }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    axios.get('/api/orders?expand=products').then((response) => {
      setOrders(response.data);
      localStorage.setItem('ordersCache', JSON.stringify(response.data));
    }).catch(() => {
      const saved = localStorage.getItem('ordersCache');
      if (saved) setOrders(JSON.parse(saved));
    });
  }, []);

  return (
    <>
      <title>Orders</title>
      <Header cart={cart} />

      <div className="orders-page">
        <div className="page-title">Your Orders</div>

        <div className="orders-grid">
          {orders.map((order) => {
            return (
              <div key={order.id} className="order-container">
                <div className="order-header">
                  <div className="order-header-left-section">
                    <div className="order-date">
                      <div className="order-header-label">Order Placed:</div>
                      <div>{dayjs(order.orderTimeMs).format('MMMM D')}</div>
                    </div>
                    <div className="order-total">
                      <div className="order-header-label">Total:</div>
                      <div>{formatMony(order.totalCostCents)}</div>
                    </div>
                  </div>

                  <div className="order-header-right-section">
                    <div className="order-header-label">Order ID:</div>
                    <div>{order.id}</div>
                  </div>
                </div>

                <div className="order-details-grid">
                  {order.products.map((orderProduct) => {
                    const trackUrl = `/tracking?orderId=${order.id}&productId=${orderProduct.product.id}`;

                    return (
                      <Fragment key={orderProduct.product.id}>
                        <div className="product-image-container">
                          <img
                            src={orderProduct.product.image}
                            alt={orderProduct.product.name}
                          />
                        </div>

                        <div className="product-details">
                          <div className="product-name">
                            {orderProduct.product.name}
                          </div>
                          <div className="product-delivery-date">
                            Arriving on: {dayjs(
                              orderProduct.estimatedDeliveryTimeMs
                            ).format('MMMM D')}
                          </div>
                          <div className="product-quantity">
                            Quantity: {orderProduct.quantity}
                          </div>
                          <button className="buy-again-button button-primary">
                            <img className="buy-again-icon" src="images/icons/buy-again.png" alt="Buy again" />
                            <span className="buy-again-message">Add to Cart</span>
                          </button>
                        </div>

                        <div className="product-actions">
                          <Link
                            className="track-package-button button-secondary"
                            to={trackUrl}
                            onClick={() => {
                              localStorage.setItem(
                                'selectedTrackingItem',
                                JSON.stringify({ order, orderProduct })
                              );
                            }}
                          >
                            Track package
                          </Link>
                        </div>
                      </Fragment>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
