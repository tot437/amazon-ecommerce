import { HomePage } from './pages/home/HomePage.jsx';
import { getCartItems } from "../config/api";
import { CheckoutPage } from './pages/checkout/CheckoutPage.jsx';
import { OrdersPage } from './pages/orders/OrdersPage.jsx';
import { TrackingPage } from "./pages/trackingpage/TrackingPage.jsx";
import { Routes, Route } from 'react-router';
import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [cart, setCart] = useState([]);

  const loadCart = async () => {
    const response = await axios.get('/api/cart-items?expand=product');
    setCart(response.data);
  };

  useEffect(() => {
    loadCart();
  }, []);




  function useCart() {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      let active = true;

      getCartItems()
        .then((items) => {
          if (active) setCart(items);
        })
        .finally(() => {
          if (active) setLoading(false);
        });

      return () => {
        active = false;
      };
    }, []);

    return { cart, setCart, loading };
  }


  return (
    <Routes>
      <Route index element={<HomePage cart={cart}
        loadCart={loadCart} />} />
      <Route path="/checkout" element={<CheckoutPage cart={cart} />} />
      <Route path="/orders" element={<OrdersPage cart={cart} />} />
      <Route path="/tracking" element={<TrackingPage />} />
    </Routes>
  );
}

export default App;