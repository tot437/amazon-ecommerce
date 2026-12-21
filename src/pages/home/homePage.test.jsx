import { it, expect, describe, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import axios from 'axios';
import { HomePage } from './HomePage.jsx';

vi.mock('axios');

const mockProducts = [
  { id: '1', name: 'Black and Gray Athletic Cotton Socks - 6 Pairs', priceCents: 1090 },
  { id: '2', name: 'Intermediate Size Basketball', priceCents: 2095 }
];

describe('home page component', () => {
  let loadCart;

  beforeEach(() => {
    loadCart = vi.fn();
    axios.get.mockImplementation(async (urlpath) => {
      if (urlpath === '/api/products') return { data: mockProducts };
    });
  });

  it('display the product correctly', async () => {
    render(
      <MemoryRouter>
        <HomePage cart={[]} loadCart={loadCart} />
      </MemoryRouter>
    );

    const productContainer = await screen.findAllByTestId('product-container');
    expect(productContainer.length).toBe(2);
    expect(
      within(productContainer[0]).getByText('Black and Gray Athletic Cotton Socks - 6 Pairs')
    ).toBeInTheDocument();
  });
});
