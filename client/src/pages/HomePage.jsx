import { useSelector } from "react-redux";
import CategoryTile from "../components/product/CategoryTile";
import FeaturedProduct from "../components/product/FeaturedProduct";
import ProductList from "../components/product/ProductList";
import Loader from "../components/ui/Loader";
import Message from "../components/ui/Message";
import useProductList from "../hooks/useProductList";
import { getTintClass } from "../utils/tints";

const FEATURED_COUNT = 5;

const HomePage = () => {
  const categories = useSelector((state) => state.catalog.categories);
  const list = useProductList({ limit: 8 });
  const products = list.items;

  if (list.error) {
    return (
      <div className="page">
        <Message title="The store could not be loaded" text={list.error} />
      </div>
    );
  }
  if (products.length === 0) {
    if (list.loading) return <Loader />;
    return (
      <div className="page">
        <Message title="This store has no products yet" />
      </div>
    );
  }

  return (
    <div className="page">
      <FeaturedProduct products={products.slice(0, FEATURED_COUNT)} />

      {categories.length > 0 && (
        <section className="section">
          <h2 className="section-title">Shop by category</h2>
          <div className="category-row">
            {categories.map((category) => (
              <CategoryTile
                key={category.id}
                category={category}
                tint={getTintClass(categories, category.id)}
              />
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">All products</h2>
          <span className="text-soft">
            Showing {products.length} of {list.total}
          </span>
        </div>
        <ProductList list={list} />
      </section>
    </div>
  );
};

export default HomePage;
