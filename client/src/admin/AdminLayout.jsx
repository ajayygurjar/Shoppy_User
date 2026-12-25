import { useDispatch, useSelector } from "react-redux";
import { NavLink, Outlet } from "react-router-dom";
import Loader from "../components/ui/Loader";
import Message from "../components/ui/Message";
import { openAuthModal } from "../store/authSlice";
import { isAdmin } from "../utils/roles";

const links = [
  { to: "/admin/products", label: "Products" },
  { to: "/admin/categories", label: "Categories" },
  { to: "/admin/orders", label: "Orders" },
];

// Wraps every admin page. The server checks the role on each request,
// this check only decides what to show on screen.
const AdminLayout = () => {
  const dispatch = useDispatch();
  const { user, isReady } = useSelector((state) => state.auth);

  if (!isReady) return <Loader />;

  if (!user) {
    return (
      <div className="page">
        <Message title="Log in to manage the store">
          <button
            type="button"
            className="button button-primary"
            onClick={() => dispatch(openAuthModal())}
          >
            Log in
          </button>
        </Message>
      </div>
    );
  }

  if (!isAdmin(user)) {
    return (
      <div className="page">
        <Message
          title="This area is for store admins"
          text="Your account does not have access to it."
        />
      </div>
    );
  }

  const visibleLinks =
    user.role === "SUPER_ADMIN" ? [...links, { to: "/admin/stores", label: "Stores" }] : links;

  return (
    <div className="page">
      <h1 className="section-title">Store admin</h1>
      <nav className="admin-tabs" aria-label="Admin sections">
        {visibleLinks.map((link) => (
          <NavLink key={link.to} to={link.to}>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
};

export default AdminLayout;
