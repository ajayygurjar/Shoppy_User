import Loader from "../ui/Loader";
import Message from "../ui/Message";
import ProductCard from "./ProductCard";

// Shows the result of useProductList: the grid, a loader, an error
// or an empty note, and a button for the next page.
const ProductList = ({ list, emptyTitle = "No products found" }) => {
  const { items, loading, error, hasMore, loadMore } = list;

  if (error) {
    return <Message title="Products could not be loaded" text={error} />;
  }
  if (loading && items.length === 0) {
    return <Loader />;
  }
  if (items.length === 0) {
    return <Message title={emptyTitle} />;
  }

  return (
    <>
      <div className="product-grid">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {hasMore && (
        <div className="load-more">
          <button
            type="button"
            className="button button-secondary"
            disabled={loading}
            onClick={loadMore}
          >
            {loading ? "Loading" : "Show more products"}
          </button>
        </div>
      )}
    </>
  );
};

export default ProductList;
