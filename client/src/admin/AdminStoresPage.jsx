import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import api, { getErrorMessage } from "../api/client";
import Message from "../components/ui/Message";
import { formatDate } from "../utils/format";

const emptyForm = {
  name: "",
  domain: "",
  tagline: "",
  supportEmail: "",
  adminEmail: "",
  adminPassword: "",
};

// Only the platform owner sees this page. It lists every store
// and can open a new one together with its first admin account.
const AdminStoresPage = () => {
  const user = useSelector((state) => state.auth.user);
  const [stores, setStores] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  useEffect(() => {
    if (!isSuperAdmin) return;
    api
      .get("/stores")
      .then((response) => setStores(response.data))
      .catch((err) => setError(getErrorMessage(err)));
  }, [isSuperAdmin]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    // empty optional fields are left out instead of being sent as ""
    const body = {};
    for (const [key, value] of Object.entries(form)) {
      if (value.trim()) body[key] = value.trim();
    }
    body.adminPassword = form.adminPassword;

    try {
      const response = await api.post("/stores", body);
      const created = { ...response.data, _count: { products: 0, orders: 0 } };
      setStores((current) => [...current, created]);
      setForm(emptyForm);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (!isSuperAdmin) {
    return <Message title="Only the platform owner can manage stores" />;
  }

  return (
    <div className="admin-split">
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2 className="admin-form-title">Open a new store</h2>

        <label className="field">
          Store name
          <input name="name" value={form.name} onChange={handleChange} required />
        </label>
        <label className="field">
          Web address (optional)
          <input
            name="domain"
            placeholder="shop.example.com"
            value={form.domain}
            onChange={handleChange}
          />
        </label>
        <label className="field">
          Tagline (optional)
          <input name="tagline" value={form.tagline} onChange={handleChange} />
        </label>
        <label className="field">
          Support email (optional)
          <input
            name="supportEmail"
            type="email"
            value={form.supportEmail}
            onChange={handleChange}
          />
        </label>
        <label className="field">
          Admin email
          <input
            name="adminEmail"
            type="email"
            autoComplete="off"
            value={form.adminEmail}
            onChange={handleChange}
            required
          />
        </label>
        <label className="field">
          Admin password
          <input
            name="adminPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={form.adminPassword}
            onChange={handleChange}
            required
          />
        </label>

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? "Opening" : "Open store"}
        </button>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Store</th>
              <th>Web address</th>
              <th>Products</th>
              <th>Orders</th>
              <th>Opened</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>
                  <strong>{store.name}</strong>
                  <div className="text-soft admin-small">{store.slug}</div>
                </td>
                <td>{store.domain || "No web address yet"}</td>
                <td>{store._count.products}</td>
                <td>{store._count.orders}</td>
                <td>{formatDate(store.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminStoresPage;
