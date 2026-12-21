import { useState, useEffect, useCallback } from 'react';
import { Routes, Route } from 'react-router';
import { HomePage } from './pages/home/HomePage.jsx';
import { CheckoutPage } from './pages/checkout/CheckoutPage.jsx';
import { OrdersPage } from './pages/orders/OrdersPage.jsx';
import { TrackingPage } from './pages/trackingpage/TrackingPage.jsx';
import { getCartItems } from './api';
import './App.css';

function App() {
  const [cart, setCart] = useState([]);

  const loadCart = useCallback(async () => {
    try {
      const items = await getCartItems();
      setCart(items);
    } catch (error) {
      console.error('Failed to load cart:', error);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  return (
    <Routes>
      <Route index element={<HomePage cart={cart} loadCart={loadCart} />} />
      <Route
        path="/checkout"
        element={
          <CheckoutPage cart={cart} setCart={setCart} loadCart={loadCart} />
        }
      />
      <Route
        path="/orders"
        element={<OrdersPage cart={cart} loadCart={loadCart} />}
      />
      <Route path="/tracking" element={<TrackingPage cart={cart} />} />
      <Route path="*" element={<HomePage cart={cart} loadCart={loadCart} />} />
    </Routes>
  );
}

export default App;
