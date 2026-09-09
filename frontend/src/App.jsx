import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "";

function App() {
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);

  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const [apiConnected, setApiConnected] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingRecommendation, setLoadingRecommendation] =
    useState(false);

  // Check backend and load products
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoadingProducts(true);

        const response = await fetch(
          `${API_URL}/api/products/`
        );

        if (!response.ok) {
          throw new Error("API unavailable");
        }

        const data = await response.json();

        setProducts(data);
        setApiConnected(true);
        setError("");
      } catch (error) {
        setApiConnected(false);

        setError(
          "Unable to connect to the backend. Please make sure Django is running."
        );
      } finally {
        setLoadingProducts(false);
      }
    };

    loadProducts();
  }, []);

  const totalQuantity = useMemo(() => {
    return items.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }, [items]);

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
                quantity:
                  item.quantity + Number(quantity),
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
      items.filter(
        (item) => item.product !== productId
      )
    );

    setResult(null);
    setError("");
  };

  const getProductName = (productId) => {
    const product = products.find(
      (item) => item.id === productId
    );

    return product
      ? product.name
      : "Unknown Product";
  };

  const recommendBox = async () => {
    if (items.length === 0) {
      setError(
        "Add at least one product before continuing."
      );
      return;
    }

    setLoadingRecommendation(true);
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
          data.message ||
            "No suitable box was found."
        );

        return;
      }

      setResult(data);
    } catch (error) {
      setApiConnected(false);

      setError(
        "Unable to connect to the backend. Please try again."
      );
    } finally {
      setLoadingRecommendation(false);
    }
  };

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            B
          </div>

          <div>
            <div className="brand-name">
              BoxFlow
            </div>

            <div className="brand-subtitle">
              Fulfillment Platform
            </div>
          </div>

        </div>

        <nav className="navigation">

          <div className="nav-item active">
            <span>▣</span>
            Box Recommendation
          </div>

          <div className="nav-item">
            <span>□</span>
            Orders
          </div>

          <div className="nav-item">
            <span>◫</span>
            Inventory
          </div>

          <div className="nav-item">
            <span>⚙</span>
            Settings
          </div>

        </nav>

        <div className="sidebar-footer">

          <div
            className={`system-status ${
              apiConnected
                ? "online"
                : "offline"
            }`}
          >

            <span className="status-dot"></span>

            <div>

              <strong>
                {apiConnected
                  ? "System Online"
                  : "System Offline"}
              </strong>

              <small>
                {apiConnected
                  ? "API connected"
                  : "API unavailable"}
              </small>

            </div>

          </div>

          <div className="version">
            BoxFlow v1.0
          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOP BAR */}

        <header className="topbar">

          <div>

            <div className="breadcrumb">
              Fulfillment / Box Recommendation
            </div>

            <h1>
              Box Recommendation
            </h1>

            <p>
              Find the most efficient shipping box
              for your order.
            </p>

          </div>

          <div
            className={`topbar-status ${
              apiConnected
                ? "connected"
                : "disconnected"
            }`}
          >

            <span className="status-dot"></span>

            {apiConnected
              ? "Connected"
              : "Disconnected"}

          </div>

        </header>

        {/* DASHBOARD */}

        <section className="dashboard">

          {/* LEFT COLUMN */}

          <div className="left-column">

            {/* CREATE ORDER */}

            <div className="card">

              <div className="card-header">

                <div>

                  <h2>
                    Create Order
                  </h2>

                  <p>
                    Add products and quantities
                    to build your order.
                  </p>

                </div>

                <div className="step-number">
                  01
                </div>

              </div>

              <div className="form-grid">

                <div className="field">

                  <label>
                    Product
                  </label>

                  <select
                    value={selectedProduct}
                    onChange={(e) =>
                      setSelectedProduct(
                        e.target.value
                      )
                    }
                    disabled={
                      loadingProducts ||
                      !apiConnected
                    }
                  >

                    <option value="">
                      {loadingProducts
                        ? "Loading products..."
                        : !apiConnected
                        ? "API unavailable"
                        : "Select a product"}
                    </option>

                    {products.map(
                      (product) => (
                        <option
                          key={product.id}
                          value={product.id}
                        >
                          {product.name}
                        </option>
                      )
                    )}

                  </select>

                </div>

                <div className="field">

                  <label>
                    Quantity
                  </label>

                  <div className="quantity-control">

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity(
                          Math.max(
                            1,
                            quantity - 1
                          )
                        )
                      }
                    >
                      −
                    </button>

                    <span>
                      {quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        setQuantity(
                          quantity + 1
                        )
                      }
                    >
                      +
                    </button>

                  </div>

                </div>

                <button
                  className="add-button"
                  onClick={addItem}
                  disabled={!apiConnected}
                >

                  <span>
                    +
                  </span>

                  Add Product

                </button>

              </div>

            </div>

            {/* ORDER ITEMS */}

            <div className="card">

              <div className="card-header">

                <div>

                  <h2>
                    Order Items
                  </h2>

                  <p>
                    Products currently included
                    in this order.
                  </p>

                </div>

                <div className="items-count">
                  {totalQuantity} items
                </div>

              </div>

              {items.length === 0 ? (

                <div className="empty-state">

                  <div className="empty-icon">
                    □
                  </div>

                  <h3>
                    No products added
                  </h3>

                  <p>
                    Select a product above to
                    start building your order.
                  </p>

                </div>

              ) : (

                <div className="order-list">

                  {items.map((item) => (

                    <div
                      className="order-item"
                      key={item.product}
                    >

                      <div className="product-icon">
                        {getProductName(
                          item.product
                        )
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="product-info">

                        <strong>
                          {getProductName(
                            item.product
                          )}
                        </strong>

                        <span>
                          Product ID #
                          {item.product}
                        </span>

                      </div>

                      <div className="item-quantity">
                        × {item.quantity}
                      </div>

                      <button
                        className="remove-button"
                        onClick={() =>
                          removeItem(
                            item.product
                          )
                        }
                      >
                        Remove
                      </button>

                    </div>

                  ))}

                </div>

              )}

              {error && (

                <div className="error-message">

                  <span>
                    !
                  </span>

                  {error}

                </div>

              )}

              <button
                className="recommend-button"
                onClick={recommendBox}
                disabled={
                  loadingRecommendation ||
                  items.length === 0 ||
                  !apiConnected
                }
              >

                {loadingRecommendation ? (

                  <>
                    <span className="spinner"></span>
                    Calculating best box...
                  </>

                ) : (

                  <>
                    Recommend Best Box
                    <span>→</span>
                  </>

                )}

              </button>

            </div>

          </div>

          {/* RIGHT COLUMN */}

          <div className="right-column">

            {result &&
            result.recommended_box ? (

              <div className="recommendation-card">

                <div className="recommendation-top">

                  <div className="success-badge">
                    ✓
                  </div>

                  <span>
                    BEST MATCH
                  </span>

                </div>

                <h2>
                  {
                    result
                      .recommended_box
                      .name
                  }
                </h2>

                <p className="recommendation-description">
                  This box is the most
                  cost-efficient suitable
                  option for your order.
                </p>

                <div className="box-visual">

                  <div className="box-shape">

                    <div className="box-front"></div>

                    <div className="box-top"></div>

                    <div className="box-side"></div>

                  </div>

                </div>

                <div className="price-section">

                  <span>
                    Estimated box cost
                  </span>

                  <strong>
                    ₹
                    {
                      result
                        .recommended_box
                        .cost
                    }
                  </strong>

                </div>

                <div className="result-message">

                  <span>
                    ✓
                  </span>

                  {result.message}

                </div>

              </div>

            ) : (

              <div className="placeholder-card">

                <div className="placeholder-icon">
                  📦
                </div>

                <h2>
                  Your recommendation
                </h2>

                <p>
                  Add products and click
                  <strong>
                    {" "}
                    Recommend Best Box{" "}
                  </strong>
                  to calculate the optimal
                  shipping box.
                </p>

                <div className="placeholder-line"></div>

                <div className="placeholder-row">

                  <span>
                    Selection criteria
                  </span>

                  <strong>
                    Cost + Fit
                  </strong>

                </div>

                <div className="placeholder-row">

                  <span>
                    Orientation check
                  </span>

                  <strong>
                    6 orientations
                  </strong>

                </div>

              </div>

            )}

          </div>

        </section>

        <footer className="footer">

          <span>
            BoxFlow Fulfillment Platform
          </span>

          <span>
            Smart packaging optimization
          </span>

        </footer>

      </main>

    </div>
  );
}

export default App;