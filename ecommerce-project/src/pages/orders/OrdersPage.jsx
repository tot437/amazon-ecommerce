import { Link } from 'react-router';
import { getOrders } from '../../api';
import { Header } from '../components/Header.jsx';
import dayjs from 'dayjs';
import { formatMony } from '../../utils/mony.js';

import { useState, useEffect, Fragment } from 'react';
import './OrdersPage.css';

export function OrdersPage({ cart }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getOrders();
        setOrders(data);
        localStorage.setItem('ordersCache', JSON.stringify(data));
      } catch (error) {
        console.error(error);
        const saved = localStorage.getItem('ordersCache');
        if (saved) setOrders(JSON.parse(saved));
      }
    };

    fetchOrders();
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
                    const productInfo = orderProduct.product || orderProduct;
                    const trackUrl = `/tracking?orderId=${order.id}&productId=${productInfo.id}`;

                    return (
                      <Fragment key={productInfo.id}>
                        <div className="product-image-container">
                          <img
                            src={productInfo.image}
                            alt={productInfo.name}
                          />
                        </div>

                        <div className="product-details">
                          <div className="product-name">
                            {productInfo.name}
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

