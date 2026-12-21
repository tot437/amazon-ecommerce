import { useState } from 'react';
import dayjs from 'dayjs';
import { formatMony } from '../../utils/mony.js';
import { updateCartItem, removeCartItem } from '../../api';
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

export function OrderSummary({
  cart = [],
  deliveryOptions = [],
  onDeliveryOptionChange,
  updateCart,
  loadCart,
}) {
  const [editingProductId, setEditingProductId] = useState(null);
  const [quantityInput, setQuantityInput] = useState(1);

  return (
    <div className="order-summary">
      {deliveryOptions.length > 0 &&
        cart.map((cartItem) => {
          const selectedDeliveryOption =
            deliveryOptions.find(
              (deliveryOption) =>
                deliveryOption.id === cartItem.deliveryOptionId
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

            const updated = await updateCartItem(cartItem.productId, {
              quantity: newQuantity,
            });
            setEditingProductId(null);
            if (typeof updateCart === 'function') {
              updateCart(updated);
            } else if (typeof loadCart === 'function') {
              await loadCart();
            }
          };

          const deleteCartItemHandler = async () => {
            const updated = await removeCartItem(cartItem.productId);
            if (typeof updateCart === 'function') {
              updateCart(updated);
            } else if (typeof loadCart === 'function') {
              await loadCart();
            }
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
                  <div className="product-name">{product.name}</div>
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
                        <span className="quantity-label">
                          {cartItem.quantity}
                        </span>
                      )}
                    </span>
                    <span
                      className="update-quantity-link link-primary"
                      onClick={
                        isEditing ? saveUpdatedQuantity : startUpdateQuantity
                      }
                    >
                      {isEditing ? 'Save' : 'Update'}
                    </span>
                    <span
                      className="delete-quantity-link link-primary"
                      onClick={deleteCartItemHandler}
                    >
                      Delete
                    </span>
                  </div>
                </div>

                <DeliveryOptions
                  cartItem={cartItem}
                  selectedDeliveryOption={selectedDeliveryOption}
                  deliveryOptions={deliveryOptions}
                  onDeliveryOptionChange={onDeliveryOptionChange}
                />
              </div>
            </div>
          );
        })}
    </div>
  );
}
