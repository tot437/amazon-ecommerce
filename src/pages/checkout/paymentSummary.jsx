import { formatMony } from '../../utils/mony.js';

import axios from 'axios';
import { useNavigate } from 'react-router';
import { useState } from 'react';

export function PaymentSummary({ paymentSummary = {}, cart = [], updateCart, loadCart }) {
  const navigate = useNavigate();
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  const {
    totalItems = 0,
    productCostCents = 0,
    shippingCostCents = 0,
    totalCostBeforeTaxCents = 0,
    taxCents = 0,
    totalCostCents = 0,
  } = paymentSummary;

  const createOrder = async () => {
    if (cart.length === 0 || isPlacingOrder) {
      return;
    }

    try {
      setIsPlacingOrder(true);
      await axios.post('/api/orders', {
        cart,
        paymentSummary,
      });

      if (typeof updateCart === 'function') {
        updateCart([]);
      }
      if (typeof loadCart === 'function') {
        await loadCart();
      }
      localStorage.setItem('cartUpdatedAt', Date.now().toString());
      window.dispatchEvent(new Event('cartUpdated'));
      navigate('/orders');
    } catch (error) {
      console.error(error);
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <>
      <div className="payment-summary">
        <div className="payment-summary-title">
          Payment Summary
        </div>

        <div className="payment-summary-row">
          <div>Items ({totalItems}):</div>
          <div className="payment-summary-money">
            {formatMony(productCostCents)}
          </div>
        </div>

        <div className="payment-summary-row">
          <div>Shipping &amp; handling:</div>
          <div className="payment-summary-money">
            {formatMony(shippingCostCents)}
          </div>
        </div>

        <div className="payment-summary-row subtotal-row">
          <div>Total before tax:</div>
          <div className="payment-summary-money">
            {formatMony(totalCostBeforeTaxCents)}
          </div>
        </div>

        <div className="payment-summary-row">
          <div>Estimated tax (10%):</div>
          <div className="payment-summary-money">
            {formatMony(taxCents)}
          </div>
        </div>

        <div className="payment-summary-row total-row">
          <div>Order total:</div>
          <div className="payment-summary-money">
            {formatMony(totalCostCents)}
          </div>
        </div>

        <button
          className="place-order-button button-primary"
          onClick={createOrder}
          disabled={cart.length === 0 || isPlacingOrder}
        >
          {isPlacingOrder ? 'Placing order...' : 'Place your order'}
        </button>
      </div>
    </>
  );
}
