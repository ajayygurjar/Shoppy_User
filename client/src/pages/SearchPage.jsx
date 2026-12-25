import { useSearchParams } from "react-router-dom";
import ProductList from "../components/product/ProductList";
import useProductList from "../hooks/useProductList";

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const term = searchParams.get("q") || "";
  const list = useProductList({ search: term, limit: 12 });

  return (
    <div className="page">
      <h1 className="section-title">Results for “{term}”</h1>
      <ProductList list={list} emptyTitle="Nothing matches that search" />
    </div>
  );
};

export default SearchPage;
