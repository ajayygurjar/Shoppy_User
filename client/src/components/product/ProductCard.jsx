import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/format";
import { getTintClass } from "../../utils/tints";
import AddToCartButton from "./AddToCartButton";

const ProductCard = ({ product }) => {
  const categories = useSelector((state) => state.catalog.categories);
  const tint = getTintClass(categories, product.category.id);

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className={`product-card-photo ${tint}`}>
        <img
          className="product-photo"
          src={product.imageUrl}
          alt={product.title}
          loading="lazy"
        />
      </Link>

      <div>
        <Link to={`/product/${product.id}`} className="product-card-title">
          {product.title}
        </Link>
        <div className="product-card-category">{product.category.name}</div>
      </div>

      <div className="product-card-buy">
        <span className="price">{formatPrice(product.price)}</span>
        <AddToCartButton product={product} />
      </div>
    </article>
  );
};

export default ProductCard;
