import { useState } from "react";
import { useDispatch } from "react-redux";
import api, { getErrorMessage } from "../api/client";
import Loader from "../components/ui/Loader";
import Message from "../components/ui/Message";
import useProductList from "../hooks/useProductList";
import { fetchCategories } from "../store/catalogSlice";
import { formatPrice } from "../utils/format";
import ProductForm from "./ProductForm";

const AdminProductsPage = () => {
  const dispatch = useDispatch();
  const list = useProductList({ limit: 50 });

  // null = form closed, "new" = adding, a product = editing it
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState(null);

  const handleSaved = () => {
    setEditing(null);
    list.reload();
    // product counts on the category tiles changed
    dispatch(fetchCategories());
  };

  const deleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.title}"?`)) return;
    setError(null);
    try {
      await api.delete(`/products/${product.id}`);
      list.reload();
      dispatch(fetchCategories());
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  if (editing) {
    return (
      <ProductForm
        product={editing === "new" ? null : editing}
        onSaved={handleSaved}
        onCancel={() => setEditing(null)}
      />
    );
  }

  return (
    <>
      <div className="admin-bar">
        <span className="text-soft">{list.items.length} products shown</span>
        <button type="button" className="button button-primary" onClick={() => setEditing("new")}>
          Add a product
        </button>
      </div>

      {(error || list.error) && <p className="form-error">{error || list.error}</p>}
      {list.loading && list.items.length === 0 && <Loader />}
      {!list.loading && !list.error && list.items.length === 0 && (
        <Message title="No products yet" text="Add the first product to start selling." />
      )}

      {list.items.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>
                  <span className="visually-hidden">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.items.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="admin-product">
                      <img src={product.imageUrl} alt="" />
                      <strong>{product.title}</strong>
                    </div>
                  </td>
                  <td>{product.category.name}</td>
                  <td className="price">{formatPrice(product.price)}</td>
                  <td>{product.stock === 0 ? "Sold out" : product.stock}</td>
                  <td>
                    <div className="admin-actions">
                      <button
                        type="button"
                        className="button button-secondary button-small"
                        onClick={() => setEditing(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="button button-secondary button-small"
                        onClick={() => deleteProduct(product)}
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

      {list.hasMore && (
        <div className="load-more">
          <button
            type="button"
            className="button button-secondary"
            disabled={list.loading}
            onClick={list.loadMore}
          >
            Show more products
          </button>
        </div>
      )}
    </>
  );
};

export default AdminProductsPage;
