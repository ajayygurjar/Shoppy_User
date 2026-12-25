import { Outlet, ScrollRestoration } from "react-router-dom";
import AccountModal from "../auth/AccountModal";
import AuthModal from "../auth/AuthModal";
import CartDrawer from "../cart/CartDrawer";
import Footer from "./Footer";
import Header from "./Header";

const RootLayout = () => {
  return (
    <div className="app">
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
      <Footer />

      <CartDrawer />
      <AuthModal />
      <AccountModal />
      <ScrollRestoration />
    </div>
  );
};

export default RootLayout;
