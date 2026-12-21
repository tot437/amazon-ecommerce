import { useState } from 'react';
import { formatmoney } from '../../utils/mony.js';



import axios from 'axios';

export function Product({ product, loadCart }) {
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return null;
  }

  return (
    <div className="product-container"
      data-testid="product-container">
      <div className="product-image-container">
        <img
          className="product-image"
          src={product.image}
          alt={product.name}
        />
      </div>

      <div className="product-name limit-text-to-2-lines">
        {product.name}
      </div>

      <div className="product-rating-container">
        <img data-testid="product-image"
          className="product-rating-stars"
          src={`images/ratings/rating-${product.rating?.stars * 10}.png`}
          alt={`${product.rating?.stars} out of 5 stars`}
        />
        <div className="product-rating-count link-primary">
          {product.rating?.count}
        </div>
      </div>

      <div className="product-price">
        {formatmoney(product.priceCents)}
      </div>

      <div className="product-quantity-container">
        <select value={quantity} onChange={(event) => {
          const quantitySelected = Number(event.target.value);
          setQuantity(quantitySelected);
        }}>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
          <option value="6">6</option>
          <option value="7">7</option>
          <option value="8">8</option>
          <option value="9">9</option>
          <option value="10">10</option>
        </select>
      </div>

      <div className="product-spacer"></div>

      <div className="added-to-cart">
        <img src="images/icons/checkmark.png" alt="Added" />
        Added
      </div>

      <button className="add-to-cart-button button-primary"
        onClick={async () => {
          try {
            await axios.post('/api/cart-items', {
              productId: product.id,
              quantity
            });
            await loadCart?.();
          } catch (error) {
            console.error(error);
          }
        }}>
        Add to Cart
      </button>
    </div>
  );
}