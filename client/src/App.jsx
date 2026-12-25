import { lazy, Suspense, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import RootLayout from "./components/layout/RootLayout";
import Loader from "./components/ui/Loader";
import { restoreSession } from "./store/authSlice";
import { fetchCategories, fetchStore, selectStore } from "./store/catalogSlice";

const HomePage = lazy(() => import("./pages/HomePage"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const CategoryPage = lazy(() => import("./pages/CategoryPage"));
const SearchPage = lazy(() => import("./pages/SearchPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));

// the admin pages are loaded only when an admin opens them
const AdminLayout = lazy(() => import("./admin/AdminLayout"));
const AdminProductsPage = lazy(() => import("./admin/AdminProductsPage"));
const AdminCategoriesPage = lazy(() => import("./admin/AdminCategoriesPage"));
const AdminOrdersPage = lazy(() => import("./admin/AdminOrdersPage"));
const AdminStoresPage = lazy(() => import("./admin/AdminStoresPage"));

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "products", element: <ProductsPage /> },
      { path: "product/:id", element: <ProductDetailPage /> },
      { path: "category/:slug", element: <CategoryPage /> },
      { path: "search", element: <SearchPage /> },
      { path: "orders", element: <OrdersPage /> },
      { path: "about", element: <AboutPage /> },
      {
        path: "admin",
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="products" replace /> },
          { path: "products", element: <AdminProductsPage /> },
          { path: "categories", element: <AdminCategoriesPage /> },
          { path: "orders", element: <AdminOrdersPage /> },
          { path: "stores", element: <AdminStoresPage /> },
        ],
      },
    ],
  },
]);

function App() {
  const dispatch = useDispatch();
  const storeName = useSelector(selectStore).name;

  useEffect(() => {
    dispatch(fetchStore());
    dispatch(restoreSession());
    dispatch(fetchCategories());
  }, [dispatch]);

  // the browser tab shows the name of the store being visited
  useEffect(() => {
    if (storeName) document.title = storeName;
  }, [storeName]);

  return (
    <Suspense fallback={<Loader />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}

export default App;
