import dayjs from 'dayjs';
import axios from 'axios';
import { formatMony } from '../../utils/mony.js';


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


export function DeliveryOptions({
  cartItem,
  selectedDeliveryOption,
  deliveryOptions = [],
  onDeliveryOptionChange,
  loadCart
}) {
  if (!cartItem) {
    return null;
  }

  // eslint-disable-next-line no-unused-vars
  const updateDeliveryOption = async (deliveryOption) => {
    await axios.put(`/api/cart-items/${cartItem.productId}`, {
      deliveryOptionId: deliveryOption.id
    });
    onDeliveryOptionChange?.(cartItem.productId, deliveryOption.id);
    await loadCart?.();
  };

  const fallbackOption = selectedDeliveryOption || deliveryOptions[0] || {};
  const activeOptionId = cartItem.deliveryOptionId ?? fallbackOption.id;

  return (
    <>
      <div className="delivery-options">
        <div className="delivery-options-title">
          Choose a delivery option:
        </div>
        {deliveryOptions.map((deliveryOption) => {
          let priceString = 'FREE Shipping';
          if (deliveryOption.priceCents > 0) {
            priceString = `${formatMony(
              deliveryOption.priceCents
            )} - Shipping`;
          }

          const isChecked = deliveryOption.id === activeOptionId;

          return (
            <div
              key={deliveryOption.id}
              className="delivery-option"
              onClick={() =>
                onDeliveryOptionChange?.(cartItem.productId, deliveryOption.id)
              }
            >
              <input
                type="radio"
                checked={isChecked}
                onChange={() =>
                  onDeliveryOptionChange?.(cartItem.productId, deliveryOption.id)
                }
                className="delivery-option-input"
                name={`delivery-option-${cartItem.productId}`}
              />
              <div>
                <div className="delivery-option-date">
                  {getDeliveryDateString(deliveryOption)}
                </div>
                <div className="delivery-option-price">
                  {priceString}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}