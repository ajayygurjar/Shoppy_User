import { useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import AddToCartButton from "../components/product/AddToCartButton";
import ProductCard from "../components/product/ProductCard";
import Loader from "../components/ui/Loader";
import Message from "../components/ui/Message";
import useFetch from "../hooks/useFetch";
import { formatPrice } from "../utils/format";
import { getTintClass } from "../utils/tints";

function stockLabel(stock) {
  if (stock === 0) return "Sold out";
  if (stock <= 5) return `Only ${stock} left`;
  return "In stock";
}

const RelatedProducts = ({ product }) => {
  const { data } = useFetch("/products", {
    category: product.category.slug,
    limit: 5,
  });

  const others = (data?.items || [])
    .filter((item) => item.id !== product.id)
    .slice(0, 4);
  if (others.length === 0) return null;

  return (
    <section className="section">
      <h2 className="section-title detail-related-title">
        More in {product.category.name}
      </h2>
      <div className="product-grid">
        {others.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
};

const ProductDetailPage = () => {
  const { id } = useParams();
  const categories = useSelector((state) => state.catalog.categories);
  const { data: product, loading, error } = useFetch(`/products/${id}`);

  if (loading) return <Loader />;
  if (error) {
    return (
      <div className="page">
        <Message title="Product not found" text={error}>
          <Link to="/products" className="button button-primary">
            Browse products
          </Link>
        </Message>
      </div>
    );
  }

  const tint = getTintClass(categories, product.category.id);

  return (
    <div className="page">
      <nav className="breadcrumb-line" aria-label="Breadcrumb">
        <Link to="/">Home</Link> /{" "}
        <Link to={`/category/${product.category.slug}`}>{product.category.name}</Link>{" "}
        / {product.title}
      </nav>

      <div className="detail">
        <div className={`detail-photo ${tint}`}>
          <img className="product-photo" src={product.imageUrl} alt={product.title} />
        </div>

        <div className="detail-info">
          <p className="text-soft">{product.category.name}</p>
          <h1 className="detail-title">{product.title}</h1>
          <p className="price detail-price">{formatPrice(product.price)}</p>
          <p className="detail-description">{product.description}</p>

          <dl className="detail-facts">
            <div>
              <dt>Availability</dt>
              <dd>{stockLabel(product.stock)}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{product.category.name}</dd>
            </div>
          </dl>

          <div className="detail-actions">
            <AddToCartButton
              product={product}
              label="Buy now"
              className="button button-primary"
              openAfter
            />
            <AddToCartButton product={product} className="button button-secondary" />
          </div>
        </div>
      </div>

      <RelatedProducts product={product} />
    </div>
  );
};

export default ProductDetailPage;
