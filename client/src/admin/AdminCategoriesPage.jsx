import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import api, { getErrorMessage } from "../api/client";
import Message from "../components/ui/Message";
import { fetchCategories } from "../store/catalogSlice";

const emptyForm = { name: "", imageUrl: "" };

const AdminCategoriesPage = () => {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.catalog.categories);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const startEdit = (category) => {
    setEditingId(category.id);
    setForm({ name: category.name, imageUrl: category.imageUrl });
    setError(null);
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    const body = { name: form.name.trim(), imageUrl: form.imageUrl.trim() };
    try {
      if (editingId) {
        await api.patch(`/categories/${editingId}`, body);
      } else {
        await api.post("/categories", body);
      }
      resetForm();
      dispatch(fetchCategories());
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (category) => {
    if (!window.confirm(`Delete "${category.name}"?`)) return;
    setError(null);
    try {
      await api.delete(`/categories/${category.id}`);
      if (editingId === category.id) resetForm();
      dispatch(fetchCategories());
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <div className="admin-split">
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2 className="admin-form-title">{editingId ? "Edit category" : "Add a category"}</h2>

        <label className="field">
          Name
          <input name="name" value={form.name} onChange={handleChange} required />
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
            {saving ? "Saving" : "Save category"}
          </button>
          {editingId && (
            <button type="button" className="button button-secondary" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {categories.length === 0 ? (
        <Message title="No categories yet" text="Add one before adding products." />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Products</th>
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <div className="admin-product">
                      <img src={category.imageUrl} alt="" />
                      <strong>{category.name}</strong>
                    </div>
                  </td>
                  <td>{category.productCount}</td>
                  <td>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="button button-secondary button-small"
                        onClick={() => startEdit(category)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="button button-secondary button-small"
                        onClick={() => deleteCategory(category)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
