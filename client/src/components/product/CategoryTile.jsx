import { Link } from "react-router-dom";

function countLabel(count) {
  if (count === 0) return "No products yet";
  if (count === 1) return "1 product";
  return `${count} products`;
}

const CategoryTile = ({ category, tint }) => {
  return (
    <Link to={`/category/${category.slug}`} className={`category-tile ${tint}`}>
      <div>
        <h3>{category.name}</h3>
        <p>{countLabel(category.productCount)}</p>
      </div>
      <img src={category.imageUrl} alt="" loading="lazy" />
    </Link>
  );
};

export default CategoryTile;
