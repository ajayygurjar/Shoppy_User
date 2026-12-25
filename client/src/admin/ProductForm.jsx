import { useState } from "react";
import { useSelector } from "react-redux";
import api, { getErrorMessage } from "../api/client";

function toForm(product) {
  return {
    title: product?.title || "",
    description: product?.description || "",
    // the api keeps prices in paise, the admin types rupees
    price: product ? String(product.price / 100) : "",
    stock: product ? String(product.stock) : "0",
    imageUrl: product?.imageUrl || "",
    categoryId: product?.category.id || "",
  };
}

// Used for both adding a product and editing one.
const ProductForm = ({ product, onSaved, onCancel }) => {
  const categories = useSelector((state) => state.catalog.categories);
  const [form, setForm] = useState(toForm(product));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const body = {
      title: form.title.trim(),
      description: form.description.trim(),
      price: Math.round(Number(form.price) * 100),
      stock: Number(form.stock),
      imageUrl: form.imageUrl.trim(),
      categoryId: form.categoryId,
    };

    try {
      const response = product
        ? await api.patch(`/products/${product.id}`, body)
        : await api.post("/products", body);
      onSaved(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <h2 className="admin-form-title">{product ? "Edit product" : "Add a product"}</h2>

      <label className="field">
        Title
        <input name="title" value={form.title} onChange={handleChange} required />
      </label>

      <label className="field">
        Description
        <textarea
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          required
        />
      </label>

      <div className="field-row">
        <label className="field">
          Price in rupees
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={handleChange}
            required
          />
        </label>
        <label className="field">
          Stock
          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={handleChange}
            required
          />
        </label>
      </div>

      <label className="field">
        Category
        <select name="categoryId" value={form.categoryId} onChange={handleChange} required>
          <option value="">Choose a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        Image link
        <input
          name="imageUrl"
          type="url"
          placeholder="https://"
          value={form.imageUrl}
          onChange={handleChange}
          required
        />
      </label>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={saving}>
          {saving ? "Saving" : "Save product"}
        </button>
        <button type="button" className="button button-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
};

export default ProductForm;
