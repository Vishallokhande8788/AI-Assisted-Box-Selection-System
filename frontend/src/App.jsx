import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "";

function App() {
  const [apiConnected, setApiConnected] = useState(false);

  const [name, setName] = useState("");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [items, setItems] = useState([]);

  const [result, setResult] = useState(null);

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);

  /*
   * ----------------------------------------
   * API HEALTH
   * ----------------------------------------
   */

  const checkApiStatus = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/health/`
      );

      if (!response.ok) {
        throw new Error();
      }

      setApiConnected(true);
    } catch {
      setApiConnected(false);
    }
  };

  useEffect(() => {
    checkApiStatus();

    const interval = setInterval(
      checkApiStatus,
      5000
    );

    return () => clearInterval(interval);
  }, []);

  /*
   * ----------------------------------------
   * AUTOMATIC VOLUME
   * ----------------------------------------
   */

  const productVolume = useMemo(() => {
    const l = Number(length);
    const w = Number(width);
    const h = Number(height);

    if (
      !l ||
      !w ||
      !h ||
      l <= 0 ||
      w <= 0 ||
      h <= 0
    ) {
      return 0;
    }

    return l * w * h;
  }, [length, width, height]);

  /*
   * ----------------------------------------
   * ORDER CALCULATIONS
   * ----------------------------------------
   */

  const totalWeight = useMemo(() => {
    return items.reduce(
      (total, item) =>
        total +
        Number(item.weight_kg) *
          item.quantity,
      0
    );
  }, [items]);

  const totalVolume = useMemo(() => {
    return items.reduce(
      (total, item) =>
        total +
        Number(item.volume_cm3) *
          item.quantity,
      0
    );
  }, [items]);

  const totalQuantity = useMemo(() => {
    return items.reduce(
      (total, item) =>
        total + item.quantity,
      0
    );
  }, [items]);

  /*
   * ----------------------------------------
   * ADD PRODUCT
   * ----------------------------------------
   */

  const addProduct = () => {
    setError("");

    if (!apiConnected) {
      setError(
        "Backend API is disconnected."
      );
      return;
    }

    if (!name.trim()) {
      setError(
        "Please enter a product name."
      );
      return;
    }

    if (
      !length ||
      !width ||
      !height ||
      !weight
    ) {
      setError(
        "Please enter all product dimensions and weight."
      );
      return;
    }

    if (
      Number(length) <= 0 ||
      Number(width) <= 0 ||
      Number(height) <= 0 ||
      Number(weight) <= 0
    ) {
      setError(
        "Dimensions and weight must be greater than zero."
      );
      return;
    }

    const newItem = {
      id: Date.now(),

      name: name.trim(),

      length_cm: Number(length),
      width_cm: Number(width),
      height_cm: Number(height),

      weight_kg: Number(weight),

      quantity: Number(quantity),

      volume_cm3: productVolume,
    };

    setItems([
      ...items,
      newItem,
    ]);

    setName("");
    setLength("");
    setWidth("");
    setHeight("");
    setWeight("");
    setQuantity(1);

    setResult(null);
  };

  /*
   * ----------------------------------------
   * REMOVE ITEM
   * ----------------------------------------
   */

  const removeItem = (id) => {
    setItems(
      items.filter(
        (item) => item.id !== id
      )
    );

    setResult(null);
  };

  /*
   * ----------------------------------------
   * QUANTITY
   * ----------------------------------------
   */

  const increaseQuantity = (id) => {
    setItems(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity:
                item.quantity + 1,
            }
          : item
      )
    );

    setResult(null);
  };

  const decreaseQuantity = (id) => {
    setItems(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity:
                Math.max(
                  1,
                  item.quantity - 1
                ),
            }
          : item
      )
    );

    setResult(null);
  };

  /*
   * ----------------------------------------
   * RECOMMEND BOX
   * ----------------------------------------
   */

  const recommendBox = async () => {
    setError("");

    if (!apiConnected) {
      setError(
        "Backend API is disconnected."
      );
      return;
    }

    if (items.length === 0) {
      setError(
        "Please add at least one product."
      );
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(
        `${API_URL}/api/orders/recommend-box/`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({
            items: items.map((item) => ({
              name: item.name,

              length_cm:
                item.length_cm,

              width_cm:
                item.width_cm,

              height_cm:
                item.height_cm,

              weight_kg:
                item.weight_kg,

              quantity:
                item.quantity,
            })),
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        setResult(data);
        return;
      }

      setResult(data);

      setApiConnected(true);

    } catch {
      setApiConnected(false);

      setError(
        "Unable to connect to backend API."
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * ----------------------------------------
   * CLEAR
   * ----------------------------------------
   */

  const clearOrder = () => {
    setItems([]);
    setResult(null);
    setError("");
  };

  /*
   * ----------------------------------------
   * RENDER
   * ----------------------------------------
   */

  return (
    <div className="app-shell">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-logo">
            B
          </div>

          <div>
            <h2>BoxFlow</h2>

            <p>
              Fulfillment Platform
            </p>
          </div>

        </div>

        <nav className="sidebar-nav">

          <div className="nav-section-title">
            WORKSPACE
          </div>

          <div className="nav-item active">
            <span>▣</span>
            Box Recommendation
          </div>

          <div className="nav-item">
            <span>◫</span>
            Orders
          </div>

          <div className="nav-item">
            <span>▤</span>
            Inventory
          </div>

          <div className="nav-item">
            <span>⚙</span>
            Settings
          </div>

        </nav>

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
                ? "Django API connected"
                : "API unavailable"}
            </small>

          </div>

        </div>

      </aside>

      {/* MAIN */}

      <main className="main-content">

        <header className="topbar">

          <div>

            <div className="breadcrumb">
              Workspace / Box Recommendation
            </div>

            <h1>
              Box Recommendation
            </h1>

            <p>
              Enter product dimensions and find
              the most suitable shipping box.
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
              ? "API Connected"
              : "API Disconnected"}

          </div>

        </header>

        <section className="dashboard-grid">

          {/* LEFT */}

          <div className="left-column">

            {/* PRODUCT FORM */}

            <section className="card">

              <div className="card-header">

                <div>

                  <span className="eyebrow">
                    PRODUCT DETAILS
                  </span>

                  <h2>
                    Add Product
                  </h2>

                  <p>
                    Enter the actual product
                    dimensions and weight.
                  </p>

                </div>

              </div>

              <div className="form-group">

                <label>
                  Product Name
                </label>

                <input
                  type="text"
                  placeholder="Example: Laptop"
                  value={name}
                  onChange={(e) =>
                    setName(e.target.value)
                  }
                />

              </div>

              <div className="dimension-title">
                Product Dimensions
              </div>

              <div className="dimension-grid">

                <div className="form-group">

                  <label>
                    Length (cm)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="40"
                    value={length}
                    onChange={(e) =>
                      setLength(e.target.value)
                    }
                  />

                </div>

                <div className="form-group">

                  <label>
                    Width (cm)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="30"
                    value={width}
                    onChange={(e) =>
                      setWidth(e.target.value)
                    }
                  />

                </div>

                <div className="form-group">

                  <label>
                    Height (cm)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="10"
                    value={height}
                    onChange={(e) =>
                      setHeight(e.target.value)
                    }
                  />

                </div>

              </div>

              <div className="form-row">

                <div className="form-group">

                  <label>
                    Weight (kg)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    placeholder="2.5"
                    value={weight}
                    onChange={(e) =>
                      setWeight(e.target.value)
                    }
                  />

                </div>

                <div className="form-group">

                  <label>
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.max(
                          1,
                          Number(
                            e.target.value
                          )
                        )
                      )
                    }
                  />

                </div>

              </div>

              {/* AUTOMATIC VOLUME */}

              <div className="volume-preview">

                <div>

                  <span>
                    Automatic Volume
                  </span>

                  <strong>
                    {productVolume > 0
                      ? productVolume.toFixed(2)
                      : "—"}{" "}
                    cm³
                  </strong>

                </div>

                <div className="volume-equation">

                  {length || "L"} ×{" "}
                  {width || "W"} ×{" "}
                  {height || "H"}

                </div>

              </div>

              <button
                className="secondary-button"
                onClick={addProduct}
                disabled={!apiConnected}
              >
                + Add Product
              </button>

            </section>

            {/* ORDER */}

            <section className="card">

              <div className="card-header">

                <div>

                  <span className="eyebrow">
                    CURRENT ORDER
                  </span>

                  <h2>
                    Order Items
                  </h2>

                </div>

                {items.length > 0 && (

                  <button
                    className="clear-button"
                    onClick={clearOrder}
                  >
                    Clear All
                  </button>

                )}

              </div>

              {items.length === 0 ? (

                <div className="empty-state">

                  <div className="empty-icon">
                    +
                  </div>

                  <h3>
                    No products added
                  </h3>

                  <p>
                    Enter product details above
                    to build your shipping order.
                  </p>

                </div>

              ) : (

                <div className="order-list">

                  {items.map((item) => (

                    <div
                      className="order-item"
                      key={item.id}
                    >

                      <div className="product-icon">
                        {item.name
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="order-item-info">

                        <strong>
                          {item.name}
                        </strong>

                        <span>
                          {item.length_cm} ×{" "}
                          {item.width_cm} ×{" "}
                          {item.height_cm} cm
                          {" · "}
                          {item.weight_kg} kg
                        </span>

                        <small>
                          Volume:{" "}
                          {item.volume_cm3.toFixed(
                            2
                          )}{" "}
                          cm³
                        </small>

                      </div>

                      <div className="item-quantity">

                        <button
                          onClick={() =>
                            decreaseQuantity(
                              item.id
                            )
                          }
                        >
                          −
                        </button>

                        <span>
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            increaseQuantity(
                              item.id
                            )
                          }
                        >
                          +
                        </button>

                      </div>

                      <div className="item-total">

                        <strong>
                          {(
                            item.weight_kg *
                            item.quantity
                          ).toFixed(2)}{" "}
                          kg
                        </strong>

                        <span>
                          {(
                            item.volume_cm3 *
                            item.quantity
                          ).toFixed(2)}{" "}
                          cm³
                        </span>

                      </div>

                      <button
                        className="remove-button"
                        onClick={() =>
                          removeItem(item.id)
                        }
                      >
                        ×
                      </button>

                    </div>

                  ))}

                </div>

              )}

              {items.length > 0 && (

                <div className="order-summary">

                  <div>

                    <span>
                      Total Weight
                    </span>

                    <strong>
                      {totalWeight.toFixed(2)}
                      {" kg"}
                    </strong>

                  </div>

                  <div>

                    <span>
                      Total Volume
                    </span>

                    <strong>
                      {totalVolume.toFixed(2)}
                      {" cm³"}
                    </strong>

                  </div>

                  <div>

                    <span>
                      Total Quantity
                    </span>

                    <strong>
                      {totalQuantity}
                    </strong>

                  </div>

                </div>

              )}

              {error && (

                <div className="error-message">
                  {error}
                </div>

              )}

              <button
                className="primary-button"
                onClick={recommendBox}
                disabled={
                  !apiConnected ||
                  items.length === 0 ||
                  loading
                }
              >

                {loading
                  ? "Checking Available Boxes..."
                  : "Find Best Shipping Box →"}

              </button>

            </section>

          </div>

          {/* RIGHT */}

          <div className="right-column">

            {result?.success ? (

              <section className="recommendation-card">

                <div className="recommendation-top">

                  <div>

                    <span className="eyebrow">
                      BEST MATCH
                    </span>

                    <h2>
                      {
                        result
                          .recommended_box
                          .name
                      }
                    </h2>

                    <p>
                      Suitable based on product
                      dimensions, weight, volume
                      and box cost.
                    </p>

                  </div>

                  <div className="success-badge">
                    ✓ Available
                  </div>

                </div>

                <div className="box-visual">

                  <div className="box-shape">

                    <div className="box-top"></div>

                    <div className="box-front">
                      BOX
                    </div>

                    <div className="box-side"></div>

                  </div>

                </div>

                <div className="price-card">

                  <span>
                    Box Cost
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

                <div className="details-section">

                  <h3>
                    Box Specifications
                  </h3>

                  <div className="spec-grid">

                    <div className="spec-card">

                      <span>
                        Internal Dimensions
                      </span>

                      <strong>
                        {
                          result
                            .recommended_box
                            .dimensions
                            .length_cm
                        }{" "}
                        ×{" "}
                        {
                          result
                            .recommended_box
                            .dimensions
                            .width_cm
                        }{" "}
                        ×{" "}
                        {
                          result
                            .recommended_box
                            .dimensions
                            .height_cm
                        }{" "}
                        cm
                      </strong>

                    </div>

                    <div className="spec-card">

                      <span>
                        Box Volume
                      </span>

                      <strong>
                        {
                          result
                            .recommended_box
                            .volume_cm3
                        }{" "}
                        cm³
                      </strong>

                    </div>

                    <div className="spec-card">

                      <span>
                        Max Weight
                      </span>

                      <strong>
                        {
                          result
                            .recommended_box
                            .max_weight_kg
                        }{" "}
                        kg
                      </strong>

                    </div>

                    <div className="spec-card">

                      <span>
                        Utilization
                      </span>

                      <strong>
                        {
                          result
                            .recommended_box
                            .utilization_percent
                        }%
                      </strong>

                    </div>

                  </div>

                </div>

                <div className="details-section">

                  <h3>
                    Order Analysis
                  </h3>

                  <div className="analysis-list">

                    <div>
                      <span>
                        Total Weight
                      </span>

                      <strong>
                        {
                          result
                            .order_summary
                            .total_weight_kg
                        }{" "}
                        kg
                      </strong>
                    </div>

                    <div>
                      <span>
                        Total Volume
                      </span>

                      <strong>
                        {
                          result
                            .order_summary
                            .total_volume_cm3
                        }{" "}
                        cm³
                      </strong>
                    </div>

                    <div>
                      <span>
                        Products
                      </span>

                      <strong>
                        {
                          result
                            .order_summary
                            .item_count
                        }
                      </strong>
                    </div>

                  </div>

                </div>

                <div className="recommendation-message">

                  <span>✓</span>

                  <p>
                    {result.message}
                  </p>

                </div>

              </section>

            ) : result && !result.success ? (

              <section className="no-box-card">

                <div className="no-box-icon">
                  !
                </div>

                <span className="eyebrow">
                  NO MATCH
                </span>

                <h2>
                  No Suitable Box
                </h2>

                <p>
                  {result.message}
                </p>

                <div className="failed-summary">

                  <div>

                    <span>
                      Required Weight
                    </span>

                    <strong>
                      {
                        result
                          .order_summary
                          ?.total_weight_kg
                      }{" "}
                      kg
                    </strong>

                  </div>

                  <div>

                    <span>
                      Required Volume
                    </span>

                    <strong>
                      {
                        result
                          .order_summary
                          ?.total_volume_cm3
                      }{" "}
                      cm³
                    </strong>

                  </div>

                </div>

                <div className="suggestion-box">

                  <strong>
                    What can you do?
                  </strong>

                  <p>
                    Reduce the product quantity
                    or use a smaller product.
                    You can also add a larger box
                    to the box inventory.
                  </p>

                </div>

              </section>

            ) : (

              <section className="empty-recommendation">

                <div className="recommendation-placeholder-icon">
                  ◇
                </div>

                <h2>
                  Your recommendation
                </h2>

                <p>
                  Enter actual product dimensions
                  and weight. The system will
                  automatically calculate volume
                  and find the best available box.
                </p>

                <div className="logic-preview">

                  <div>
                    <span>
                      01
                    </span>

                    <p>
                      Enter product dimensions
                    </p>
                  </div>

                  <div>
                    <span>
                      02
                    </span>

                    <p>
                      Volume is calculated automatically
                    </p>
                  </div>

                  <div>
                    <span>
                      03
                    </span>

                    <p>
                      Check weight and dimensions
                    </p>
                  </div>

                  <div>
                    <span>
                      04
                    </span>

                    <p>
                      Select lowest-cost suitable box
                    </p>
                  </div>

                </div>

              </section>

            )}

          </div>

        </section>

        <footer className="footer">

          <span>
            BoxFlow · AI-Assisted Box Selection System
          </span>

          <span>
            Django REST API · React · SQLite
          </span>

        </footer>

      </main>

    </div>
  );
}

export default App;