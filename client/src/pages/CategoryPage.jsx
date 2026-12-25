import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import ProductList from "../components/product/ProductList";
import useProductList from "../hooks/useProductList";

const CategoryPage = () => {
  const { slug } = useParams();
  const categories = useSelector((state) => state.catalog.categories);
  const category = categories.find((item) => item.slug === slug);
  const list = useProductList({ category: slug, limit: 12 });

  return (
    <div className="page">
      <h1 className="section-title">{category ? category.name : "Category"}</h1>
      <ProductList list={list} emptyTitle="No products in this category yet" />
    </div>
  );
};

export default CategoryPage;
