import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import CategoryTile from "../components/product/CategoryTile";
import FeaturedProduct from "../components/product/FeaturedProduct";
import ProductCard from "../components/product/ProductCard";
import Loader from "../components/ui/Loader";
import Message from "../components/ui/Message";
import useFetch from "../hooks/useFetch";
import { getTintClass } from "../utils/tints";

const FEATURED_COUNT = 5;

const HomePage = () => {
  const categories = useSelector((state) => state.catalog.categories);
  const { data, loading, error } = useFetch("/products", { limit: 8 });

  if (loading) return <Loader />;
  if (error) {
    return (
      <div className="page">
        <Message title="The store could not be loaded" text={error} />
      </div>
    );
  }

  const products = data.items;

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
          <h2 className="section-title">New in store</h2>
          <Link to="/products" className="button button-secondary">
            Show all products
          </Link>
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
