import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

function App() {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/products/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Products API is not available.");
        }

        return response.json();
      })
      .then((data) => {
        setProducts(data);
      })
      .catch(() => {
        setError(
          "Unable to load products. Please make sure the Django backend is running."
        );
      });
  }, []);

  const addItem = () => {
    if (!selectedProduct) {
      setError("Please select a product.");
      return;
    }

    if (quantity < 1) {
      setError("Quantity must be at least 1.");
      return;
    }

    const productId = Number(selectedProduct);

    const existingItem = items.find(
      (item) => item.product === productId
    );

    if (existingItem) {
      setItems(
        items.map((item) =>
          item.product === productId
            ? {
                ...item,
                quantity: item.quantity + Number(quantity),
              }
            : item
        )
      );
    } else {
      setItems([
        ...items,
        {
          product: productId,
          quantity: Number(quantity),
        },
      ]);
    }

    setSelectedProduct("");
    setQuantity(1);
    setError("");
    setResult(null);
  };

  const removeItem = (productId) => {
    setItems(
      items.filter((item) => item.product !== productId)
    );

    setResult(null);
  };

  const getProductName = (productId) => {
    const product = products.find(
      (product) => product.id === productId
    );

    return product ? product.name : "Unknown Product";
  };

  const recommendBox = async () => {
    if (items.length === 0) {
      setError("Please add at least one product.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `${API_URL}/api/orders/recommend-box/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            items: items,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.message || "No suitable box was found."
        );
        return;
      }

      setResult(data);
    } catch (error) {
      setError(
        "Unable to connect to the backend. Please make sure the Django server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">

      <header className="header">
        <div>
          <h1>📦 Box Selector</h1>
          <p>Smart Shipping Box Recommendation System</p>
        </div>
      </header>

      <main className="container">

        <section className="card">
          <h2>Create Order</h2>

          <div className="form-row">

            <div className="form-group">
              <label>Product</label>

              <select
                value={selectedProduct}
                onChange={(e) =>
                  setSelectedProduct(e.target.value)
                }
              >
                <option value="">
                  Select Product
                </option>

                {products.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                  >
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity</label>

              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) =>
                  setQuantity(Number(e.target.value))
                }
              />
            </div>

            <button
              className="add-btn"
              onClick={addItem}
            >
              + Add Product
            </button>

          </div>
        </section>

        <section className="card">

          <h2>Order Items</h2>

          {items.length === 0 ? (
            <div className="empty">
              No products added yet.
            </div>
          ) : (
            <div className="items">

              {items.map((item) => (
                <div
                  className="item"
                  key={item.product}
                >
                  <div>
                    <strong>
                      {getProductName(item.product)}
                    </strong>

                    <span>
                      Quantity: {item.quantity}
                    </span>
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() =>
                      removeItem(item.product)
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}

            </div>
          )}

          {error && (
            <div className="error">
              {error}
            </div>
          )}

          <button
            className="recommend-btn"
            onClick={recommendBox}
            disabled={loading}
          >
            {loading
              ? "Finding Best Box..."
              : "📦 Recommend Best Box"}
          </button>

        </section>

        {result && result.recommended_box && (
          <section className="result-card">

            <div className="success-icon">
              ✓
            </div>

            <h2>Recommended Box</h2>

            <p>{result.message}</p>

            <div className="box-details">

              <div>
                <span>Box Name</span>

                <strong>
                  {result.recommended_box.name}
                </strong>
              </div>

              <div>
                <span>Box Cost</span>

                <strong>
                  ₹{result.recommended_box.cost}
                </strong>
              </div>

            </div>

          </section>
        )}

      </main>

    </div>
  );
}

export default App;