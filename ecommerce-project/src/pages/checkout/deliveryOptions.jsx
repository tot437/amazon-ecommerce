import dayjs from 'dayjs';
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
}) {
  if (!cartItem) {
    return null;
  }

  const fallbackOption = selectedDeliveryOption || deliveryOptions[0] || {};
  const activeOptionId = cartItem.deliveryOptionId ?? fallbackOption.id;

  return (
    <div className="delivery-options">
      <div className="delivery-options-title">Choose a delivery option:</div>
      {deliveryOptions.map((deliveryOption) => {
        const priceString =
          deliveryOption.priceCents > 0
            ? `${formatMony(deliveryOption.priceCents)} - Shipping`
            : 'FREE Shipping';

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
              onClick={(e) => e.stopPropagation()}
              className="delivery-option-input"
              name={`delivery-option-${cartItem.productId}`}
            />
            <div>
              <div className="delivery-option-date">
                {getDeliveryDateString(deliveryOption)}
              </div>
              <div className="delivery-option-price">{priceString}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}