import { useEffect, useState } from 'react';
import { Header } from '../components/Header.jsx';
import './HomePage.css';
import { ProductsGrid } from './ProductsGrid.jsx';
import { getProducts } from '../../api';

export function HomePage({ cart = [], loadCart }) {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const getHomeData = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error(error);
      }
    };

    getHomeData();
  }, []);

  return (
    <>
      <title>Ecommerce Project</title>
      <Header cart={cart} />

      <div className="home-page">
        <ProductsGrid products={products} loadCart={loadCart} />
      </div>
    </>
  );
}
