import ProductList from "../components/product/ProductList";
import useProductList from "../hooks/useProductList";

const ProductsPage = () => {
  const list = useProductList({ limit: 12 });

  return (
    <div className="page">
      <h1 className="section-title">All products</h1>
      <ProductList list={list} />
    </div>
  );
};

export default ProductsPage;
