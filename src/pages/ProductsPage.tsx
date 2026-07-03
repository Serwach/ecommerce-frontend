import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, type Product, type CartItem } from '../api/api';
import { useAuth } from '../context/AuthContext';
import CheckoutModal from './CheckoutModal';

interface CartEntry extends CartItem {
  name: string;
  price: number;
}

export default function ProductsPage() {
  const { customer, logout } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);

  useEffect(() => {
    if (!customer) {
      navigate('/login');
      return;
    }
    api
      .getProducts()
      .then(setProducts)
      .catch(() => setError('Nie udało się załadować produktów'))
      .finally(() => setLoadingProducts(false));
  }, [customer, navigate]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.productId === product.id);
      if (existing) {
        return prev.map((e) =>
          e.productId === product.id ? { ...e, quantity: e.quantity + 1 } : e
        );
      }
      return [...prev, { productId: product.id, quantity: 1, name: product.name, price: product.price }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((e) => e.productId !== productId));
  };

  const changeQty = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((e) => (e.productId === productId ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const cartTotal = cart.reduce((sum, e) => sum + e.price * e.quantity, 0);
  const cartCount = cart.reduce((sum, e) => sum + e.quantity, 0);

  const handleOrderSuccess = () => {
    setShowCheckout(false);
    setCart([]);
    setOrderSuccess(true);
    setTimeout(() => setOrderSuccess(false), 4000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="products-layout">
      <header className="topbar">
        <span className="topbar-brand">Sklep</span>
        <span className="topbar-user">
          Witaj, {customer?.firstName} {customer?.lastName}
        </span>
        <button className="btn-ghost" onClick={handleLogout}>
          Wyloguj
        </button>
      </header>

      <div className="products-body">
        <main className="products-main">
          <h2>Produkty</h2>
          {error && <p className="error">{error}</p>}
          {loadingProducts ? (
            <p className="loading">Ładowanie produktów...</p>
          ) : products.length === 0 ? (
            <p>Brak produktów w sklepie.</p>
          ) : (
            <div className="product-grid">
              {products.map((p) => (
                <div key={p.id} className="product-card">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="product-img" />
                  ) : (
                    <div className="product-img-placeholder" />
                  )}
                  <div className="product-info">
                    <h3>{p.name}</h3>
                    {p.description && <p className="product-desc">{p.description}</p>}
                    <div className="product-footer">
                      <span className="product-price">
                        {Number(p.price).toFixed(2)} zł
                      </span>
                      <button className="btn-primary" onClick={() => addToCart(p)}>
                        + Dodaj do koszyka
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        <aside className="cart-sidebar">
          <h2>Koszyk {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}</h2>
          {orderSuccess && <p className="success">Zamówienie złożone! Dziękujemy.</p>}
          {cart.length === 0 ? (
            <p className="cart-empty">Koszyk jest pusty</p>
          ) : (
            <>
              <ul className="cart-list">
                {cart.map((e) => (
                  <li key={e.productId} className="cart-item">
                    <div className="cart-item-name">{e.name}</div>
                    <div className="cart-item-controls">
                      <button onClick={() => changeQty(e.productId, -1)}>−</button>
                      <span>{e.quantity}</span>
                      <button onClick={() => changeQty(e.productId, +1)}>+</button>
                    </div>
                    <div className="cart-item-price">
                      {(e.price * e.quantity).toFixed(2)} zł
                    </div>
                    <button className="cart-remove" onClick={() => removeFromCart(e.productId)}>
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
              <div className="cart-total">
                <strong>Suma: {cartTotal.toFixed(2)} zł</strong>
              </div>
              <button
                className="btn-primary btn-order"
                onClick={() => setShowCheckout(true)}
              >
                Złóż zamówienie
              </button>
            </>
          )}
        </aside>
      </div>

      {showCheckout && customer && (
        <CheckoutModal
          customerId={customer.id}
          items={cart.map(({ productId, quantity }) => ({ productId, quantity }))}
          cartTotal={cartTotal}
          onSuccess={handleOrderSuccess}
          onCancel={() => setShowCheckout(false)}
        />
      )}
    </div>
  );
}
