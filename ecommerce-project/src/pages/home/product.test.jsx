import { it, expect, describe, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Product } from './product.jsx';

const makeProduct = (overrides = {}) => ({
  id: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
  image: 'images/products/athletic-cotton-socks-6-pairs.jpg',
  name: 'Black and Gray Athletic Cotton Socks - 6 Pairs',
  rating: { stars: 4.5, count: 87 },
  priceCents: 1090,
  keywords: ['socks', 'sports', 'apparel'],
  ...overrides
});

describe('product component', () => {
  it('display the product details correctly', () => {
    const product = makeProduct();
    const loadCart = vi.fn();

    render(<Product product={product} loadCart={loadCart} />);

    expect(screen.getByText(product.name)).toBeInTheDocument();
    expect(screen.getByText('$10.90')).toBeInTheDocument();
  });
});
