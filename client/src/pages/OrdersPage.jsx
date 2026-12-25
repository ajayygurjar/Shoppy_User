import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import api, { getErrorMessage } from "../api/client";
import Loader from "../components/ui/Loader";
import Message from "../components/ui/Message";
import { openAuthModal } from "../store/authSlice";
import { formatDate, formatPrice, formatStatus } from "../utils/format";

const paymentLabels = {
  COD: "cash on delivery",
  ONLINE: "online payment",
};

const canCancel = (order) => order.status === "PLACED" || order.status === "PROCESSING";

const OrderRow = ({ order, onCancel, cancelling }) => {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const titles = order.items.map((item) => item.title).join(", ");

  return (
    <li className="order">
      <div className="order-items">
        <div className="order-thumbs">
          {order.items.slice(0, 3).map((item) => (
            <div key={item.id} className="order-thumb">
              <img className="product-photo" src={item.imageUrl} alt="" />
            </div>
          ))}
        </div>
        <div>
          <strong>{titles}</strong>
          <div className="text-soft order-meta">
            {itemCount} {itemCount === 1 ? "item" : "items"},{" "}
            {paymentLabels[order.paymentMethod]}
          </div>
        </div>
      </div>

      <span className="order-date">{formatDate(order.createdAt)}</span>
      <span className={`status status-${order.status.toLowerCase()}`}>
        {formatStatus(order.status)}
      </span>
      <span className="price order-total">{formatPrice(order.total)}</span>

      <span className="order-action">
        {canCancel(order) && (
          <button
            type="button"
            className="button button-secondary button-small"
            disabled={cancelling}
            onClick={() => onCancel(order)}
          >
            {cancelling ? "Cancelling" : "Cancel order"}
          </button>
        )}
      </span>
    </li>
  );
};

const OrdersPage = () => {
  const dispatch = useDispatch();
  const { user, isReady } = useSelector((state) => state.auth);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api
      .get("/orders")
      .then((response) => setOrders(response.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [user]);

  const cancelOrder = async (order) => {
    if (!window.confirm("Cancel this order?")) return;
    setCancellingId(order.id);
    setError(null);
    try {
      const response = await api.post(`/orders/${order.id}/cancel`);
      setOrders((current) =>
        current.map((item) => (item.id === order.id ? response.data : item))
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancellingId(null);
    }
  };

  if (!isReady) return <Loader />;

  if (!user) {
    return (
      <div className="page">
        <Message title="Log in to see your orders">
          <button
            type="button"
            className="button button-primary"
            onClick={() => dispatch(openAuthModal())}
          >
            Log in
          </button>
        </Message>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="section-title">Your orders</h1>

      {error && <p className="form-error">{error}</p>}
      {loading && <Loader />}

      {!loading && orders.length === 0 && (
        <Message title="No orders yet" text="When you place an order it shows up here.">
          <Link to="/products" className="button button-primary">
            Browse products
          </Link>
        </Message>
      )}

      <ul className="order-list">
        {orders.map((order) => (
          <OrderRow
            key={order.id}
            order={order}
            onCancel={cancelOrder}
            cancelling={cancellingId === order.id}
          />
        ))}
      </ul>
    </div>
  );
};

export default OrdersPage;
