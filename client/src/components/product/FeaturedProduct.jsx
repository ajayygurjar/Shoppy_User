import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { formatPrice } from "../../utils/format";
import { getTintClass } from "../../utils/tints";
import AddToCartButton from "./AddToCartButton";

const SLIDE_TIME = 6000;

// The large panel at the top of the home page. It shows one product at a
// time and moves to the next one by itself or when a dot is clicked.
const FeaturedProduct = ({ products }) => {
  const categories = useSelector((state) => state.catalog.categories);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    // people who asked their device for less motion do not get auto sliding
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches || products.length < 2) return;

    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % products.length);
    }, SLIDE_TIME);
    return () => clearInterval(timer);
  }, [products.length, index]);

  const product = products[index];
  if (!product) return null;

  const tint = getTintClass(categories, product.category.id);

  return (
    <section className={`featured ${tint}`} aria-label="Featured product">
      <div className="featured-copy">
        <p className="featured-category">{product.category.name}</p>
        <h1 className="featured-title">{product.title}</h1>
        <p className="featured-description">{product.description}</p>

        <div className="featured-buy">
          <span className="price">{formatPrice(product.price)}</span>
          <AddToCartButton product={product} className="button button-primary" />
          <Link to={`/product/${product.id}`} className="button button-secondary">
            View product
          </Link>
        </div>

        <div className="featured-dots">
          {products.map((item, dotIndex) => (
            <button
              key={item.id}
              type="button"
              className={dotIndex === index ? "active" : ""}
              aria-label={`Show ${item.title}`}
              aria-current={dotIndex === index}
              onClick={() => setIndex(dotIndex)}
            />
          ))}
        </div>
      </div>

      <Link to={`/product/${product.id}`} className="featured-photo">
        <img className="product-photo" src={product.imageUrl} alt={product.title} />
      </Link>
    </section>
  );
};

export default FeaturedProduct;
