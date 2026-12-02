import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API = "http://localhost:3000";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios.get(`${API}/products`)
      .then((response) => setProducts(response.data))
      .catch(() => setMessage("Gagal get produk"));
  }, []);

  function addToCart(product) {
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      setCart(cart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  }

  function updateQuantity(id, amount) {
    setCart(
      cart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  async function checkout() {
    if (!customer.trim()) {
      setMessage("Nama wajib diisi");
      return;
    }

    if (cart.length === 0) {
      setMessage("Keranjang belanja kosong");
      return;
    }

    try {
      const response = await axios.post(`${API}/api/orders`, {
        customer,
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity
        }))
      });

      setMessage(response.data.message);
      setCart([]);
      setCustomer("");

      const result = await axios.get(`${API}/products`);
      setProducts(result.data);
    } catch (error) {
      setMessage(error.response?.data?.message || "Gagal checkout");
    }
  }

  return (
    <div className="container">
      <header>
        <h1>Hilton Store</h1>
        <p>Parfum</p>
      </header>

      <h2>Daftar Produk</h2>
      <div className="products">
        {products.map((product) => (
          <div className="product-card" key={product.id}>
            <h3>{product.name}</h3>
            <p>Harga : Rp {product.price.toLocaleString("id-ID")}</p>
            <p>Stok : {product.stock}</p>
            <button onClick={() => addToCart(product)}>
              Tambah ke keranjang
            </button>
          </div>
        ))}
      </div>

      <h2>Keranjang Belanja</h2>
      {cart.map((item) => (
        <div className="cart-item" key={item.id}>
          <span>
            {item.name} - Rp {(item.price * item.quantity).toLocaleString("id-ID")}
          </span>
          <button onClick={() => updateQuantity(item.id, -1)}>-</button>
          <span>{item.quantity}</span>
          <button onClick={() => updateQuantity(item.id, 1)}>+</button>
        </div>
      ))}
      <h3>Total: Rp {total.toLocaleString("id-ID")}</h3>

      <h2>Checkout</h2>
      <input
        type="text"
        placeholder="Nama pelanggan"
        value={customer}
        onChange={(e) => setCustomer(e.target.value)}
      />
      <button onClick={checkout}>Buat pesanan</button>
      {message && <p>{message}</p>}
    </div>
  );
}

export default App;