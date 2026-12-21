import { Link } from 'react-router';
import { useState, useEffect } from 'react';
import './checkout-header.css';
import './CheckoutPage.css';
import { PaymentSummary } from './paymentSummary.jsx';
import { OrderSummary } from './orderSummary.jsx';
import {
  getDeliveryOptions,
  updateCartItem,
  DEFAULT_DELIVERY_OPTIONS,
} from '../../api';

export function CheckoutPage({ cart = [], setCart, loadCart }) {
  const [deliveryOptions, setDeliveryOptions] = useState(
    DEFAULT_DELIVERY_OPTIONS
  );
  const [localCart, setLocalCart] = useState(cart);

  useEffect(() => {
    setLocalCart(cart);
  }, [cart]);

  useEffect(() => {
    let active = true;
    const fetchCheckoutData = async () => {
      try {
        const data = await getDeliveryOptions();
        if (active && Array.isArray(data) && data.length > 0) {
          setDeliveryOptions(data);
        }
      } catch (error) {
        console.error(error);
        if (active) setDeliveryOptions(DEFAULT_DELIVERY_OPTIONS);
      }
    };

    fetchCheckoutData();
    return () => {
      active = false;
    };
  }, []);

  const currentCart = setCart ? cart : localCart;
  const updateCart = setCart ? setCart : setLocalCart;

  async function handleDeliveryOptionChange(productId, deliveryOptionId) {
    updateCart((prevCart) =>
      prevCart.map((cartItem) =>
        cartItem.productId === productId
          ? { ...cartItem, deliveryOptionId }
          : cartItem
      )
    );
    await updateCartItem(productId, { deliveryOptionId });
  }

  function getPaymentSummary() {
    let totalItems = 0;
    let productCostCents = 0;
    let shippingCostCents = 0;

    currentCart.forEach((cartItem) => {
      const quantity = cartItem.quantity || 0;
      const priceCents = cartItem.product?.priceCents || 0;

      totalItems += quantity;
      productCostCents += priceCents * quantity;

      const selectedDeliveryOption =
        deliveryOptions.find(
          (deliveryOption) => deliveryOption.id === cartItem.deliveryOptionId
        ) || deliveryOptions[0];

      if (selectedDeliveryOption) {
        shippingCostCents += selectedDeliveryOption.priceCents || 0;
      }
    });

    const totalCostBeforeTaxCents = productCostCents + shippingCostCents;
    const taxCents = Math.round(totalCostBeforeTaxCents * 0.1);
    const totalCostCents = totalCostBeforeTaxCents + taxCents;

    return {
      totalItems,
      productCostCents,
      shippingCostCents,
      totalCostBeforeTaxCents,
      taxCents,
      totalCostCents,
    };
  }

  const paymentSummary = getPaymentSummary();

  return (
    <>
      <title>Checkout</title>

      <div className="checkout-header">
        <div className="header-content">
          <div className="checkout-header-left-section">
            <Link to="/">
              <img className="logo" src="images/logo.png" alt="Logo" />
              <img
                className="mobile-logo"
                src="images/mobile-logo.png"
                alt="Mobile logo"
              />
            </Link>
          </div>

          <div className="checkout-header-middle-section">
            Checkout (
            <Link className="return-to-home-link" to="/">
              {paymentSummary.totalItems} items
            </Link>
            )
          </div>

          <div className="checkout-header-right-section">
            <img
              src="images/icons/checkout-lock-icon.png"
              alt="Secure checkout"
            />
          </div>
        </div>
      </div>

      <div className="checkout-page">
        <div className="page-title">Review your order</div>

        <div className="checkout-grid">
          <OrderSummary
            cart={currentCart}
            deliveryOptions={deliveryOptions}
            onDeliveryOptionChange={handleDeliveryOptionChange}
            updateCart={updateCart}
            loadCart={loadCart}
          />

          <PaymentSummary
            paymentSummary={paymentSummary}
            cart={currentCart}
            updateCart={updateCart}
            loadCart={loadCart}
          />
        </div>
      </div>
    </>
  );
}
