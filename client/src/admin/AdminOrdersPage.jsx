import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";
import Loader from "../components/ui/Loader";
import Message from "../components/ui/Message";
import { formatDate, formatPrice, formatStatus } from "../utils/format";

const statuses = ["PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

// The steps an order can take next. The server enforces the same rule.
const nextSteps = {
  PLACED: [
    { status: "PROCESSING", label: "Start processing" },
    { status: "CANCELLED", label: "Cancel" },
  ],
  PROCESSING: [
    { status: "SHIPPED", label: "Mark shipped" },
    { status: "CANCELLED", label: "Cancel" },
  ],
  SHIPPED: [{ status: "DELIVERED", label: "Mark delivered" }],
  DELIVERED: [],
  CANCELLED: [],
};

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .get("/admin/orders", { params: { status: filter || undefined } })
      .then((response) => setOrders(response.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [filter]);

  const updateStatus = async (order, status) => {
    if (status === "CANCELLED" && !window.confirm("Cancel this order?")) return;
    setUpdatingId(order.id);
    setError(null);
    try {
      const response = await api.patch(`/admin/orders/${order.id}/status`, { status });
      setOrders((current) =>
        current.map((item) =>
          item.id === order.id ? { ...item, status: response.data.status } : item
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <>
      <div className="admin-bar">
        <label className="admin-filter">
          Show
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="">All orders</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
        </label>
        <span className="text-soft">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      {error && <p className="form-error">{error}</p>}
      {loading && <Loader />}
      {!loading && !error && orders.length === 0 && <Message title="No orders here yet" />}

      {!loading && orders.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <ul className="admin-order-items">
                      {order.items.map((item) => (
                        <li key={item.id}>
                          {item.quantity} x {item.title}
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td>
                    {order.user.name || order.user.email}
                    <div className="text-soft admin-small">{order.deliveryAddress}</div>
                  </td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td className="price">{formatPrice(order.total)}</td>
                  <td>
                    <span className={`status status-${order.status.toLowerCase()}`}>
                      {formatStatus(order.status)}
                    </span>
                  </td>
                  <td>
                    <div className="admin-actions">
                      {nextSteps[order.status].map((step) => (
                        <button
                          key={step.status}
                          type="button"
                          className="button button-secondary button-small"
                          disabled={updatingId === order.id}
                          onClick={() => updateStatus(order, step.status)}
                        >
                          {step.label}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
};

export default AdminOrdersPage;
