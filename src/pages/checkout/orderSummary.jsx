import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import axios from 'axios';
import { formatMony } from '../../utils/mony.js';

import { DeliveryOptions } from './deliveryOptions.jsx';

function getDeliveryDateString(deliveryOption) {
  const daysToAdd =
    deliveryOption.deliveryDays ??
    (deliveryOption.priceCents === 0
      ? 7
      : deliveryOption.priceCents === 499
        ? 3
        : 1);

  return dayjs().add(daysToAdd, 'day').format('dddd, MMMM D');
}


export function OrderSummary({ cart = [], deliveryOptions = [], onDeliveryOptionChange, loadCart }) {
  const [localCart, setLocalCart] = useState(cart);
  const [editingProductId, setEditingProductId] = useState(null);
  const [quantityInput, setQuantityInput] = useState(1);

  useEffect(() => {
    setLocalCart((prevCart) => {
      const prevProductMap = new Map(
        prevCart.map((item) => [item.productId, item.product]).filter(([, prod]) => prod)
      );

      return cart.map((item) => ({
        ...item,
        product: item.product || prevProductMap.get(item.productId) || {},
      }));
    });
  }, [cart]);

  useEffect(() => {
    const syncCart = async () => {
      if (typeof loadCart === 'function') {
        await loadCart();
      } else {
        const res = await axios.get('/api/cart-items');
        if (Array.isArray(res.data)) {
          setLocalCart((prevCart) => {
            const prevProductMap = new Map(
              prevCart.map((item) => [item.productId, item.product]).filter(([, prod]) => prod)
            );

            return res.data.map((item) => ({
              ...item,
              product: item.product || prevProductMap.get(item.productId) || {},
            }));
          });
        }
      }
    };

    const handleStorageChange = async (event) => {
      if (event.key === 'cartUpdatedAt') {
        await syncCart();
      }
    };

    const handleLocalCartUpdated = async () => {
      await syncCart();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('cartUpdated', handleLocalCartUpdated);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('cartUpdated', handleLocalCartUpdated);
    };
  }, [loadCart]);

  const notifyCartUpdated = async (updatedCartSetter) => {
    localStorage.setItem('cartUpdatedAt', Date.now().toString());
    window.dispatchEvent(new Event('cartUpdated'));
    if (typeof updatedCartSetter === 'function') {
      setLocalCart(updatedCartSetter);
    }
    if (typeof loadCart === 'function') {
      await loadCart();
    }
  };

  return (
    <>
      <div className="order-summary">
        {deliveryOptions.length > 0 && localCart.map((cartItem) => {
          const selectedDeliveryOption =
            deliveryOptions.find(
              (deliveryOption) => deliveryOption.id === cartItem.deliveryOptionId
            ) || deliveryOptions[0];

          const product = cartItem.product || {};
          const isEditing = editingProductId === cartItem.productId;

          const startUpdateQuantity = () => {
            setEditingProductId(cartItem.productId);
            setQuantityInput(cartItem.quantity);
          };

          const saveUpdatedQuantity = async () => {
            const newQuantity = Number(quantityInput);
            if (!Number.isInteger(newQuantity) || newQuantity < 1) {
              return;
            }

            await axios.put(`/api/cart-items/${cartItem.productId}`, {
              quantity: newQuantity,
            });
            setEditingProductId(null);
            await notifyCartUpdated((prevCart) =>
              prevCart.map((item) =>
                item.productId === cartItem.productId
                  ? { ...item, quantity: newQuantity }
                  : item
              )
            );
          };

          const deleateCartItems = async () => {
            await axios.delete(`/api/cart-items/${cartItem.productId}`);
            await notifyCartUpdated((prevCart) =>
              prevCart.filter((item) => item.productId !== cartItem.productId)
            );
          };

          return (
            <div key={cartItem.productId} className="cart-item-container">
              <div className="delivery-date">
                Delivery date: {getDeliveryDateString(selectedDeliveryOption)}
              </div>

              <div className="cart-item-details-grid">
                <img
                  className="product-image"
                  src={product.image}
                  alt={product.name || 'Product'}
                />

                <div className="cart-item-details">
                  <div className="product-name">
                    {product.name}
                  </div>
                  <div className="product-price">
                    {formatMony(product.priceCents || 0)}
                  </div>
                  <div className="product-quantity">
                    <span>
                      Quantity:{' '}
                      {isEditing ? (
                        <input
                          type="number"
                          min="1"
                          className="quantity-input"
                          value={quantityInput}
                          onChange={(e) => setQuantityInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              saveUpdatedQuantity();
                            }
                          }}
                        />
                      ) : (
                        <span className="quantity-label">{cartItem.quantity}</span>
                      )}
                    </span>
                    <span
                      className="update-quantity-link link-primary"
                      onClick={isEditing ? saveUpdatedQuantity : startUpdateQuantity}
                    >
                      {isEditing ? 'Save' : 'Update'}
                    </span>
                    <span className="delete-quantity-link link-primary" onClick={deleateCartItems}>
                      Delete
                    </span>
                  </div>
                </div>

                <DeliveryOptions
                  cartItem={cartItem}
                  selectedDeliveryOption={selectedDeliveryOption}
                  deliveryOptions={deliveryOptions}
                  onDeliveryOptionChange={onDeliveryOptionChange}
                  loadCart={loadCart}
                />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
