import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { openAccountModal, openAuthModal } from "../../store/authSlice";
import { openCart, selectCartCount } from "../../store/cartSlice";
import { selectStore } from "../../store/catalogSlice";
import { isAdmin } from "../../utils/roles";

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const cartCount = useSelector(selectCartCount);
  const store = useSelector(selectStore);
  const [searchTerm, setSearchTerm] = useState("");

  const submitSearch = (event) => {
    event.preventDefault();
    const term = searchTerm.trim();
    if (!term) return;
    navigate(`/search?q=${encodeURIComponent(term)}`);
    setSearchTerm("");
  };

  return (
    <header className="header">
      <Link to="/" className="header-logo">
        {store.name}
      </Link>

      <form className="header-search" role="search" onSubmit={submitSearch}>
        <i className="bi bi-search" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search products"
          placeholder="Search headphones, earbuds, watches"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
      </form>

      <nav className="header-nav">
        <NavLink to="/about">About</NavLink>
        {user && <NavLink to="/orders">Orders</NavLink>}
        {isAdmin(user) && <NavLink to="/admin">Admin</NavLink>}

        <button
          type="button"
          className="icon-button header-cart"
          aria-label={`Open cart, ${cartCount} items`}
          onClick={() => dispatch(openCart())}
        >
          <i className="bi bi-cart" aria-hidden="true" />
          {cartCount > 0 && <span className="header-cart-count">{cartCount}</span>}
        </button>

        {user ? (
          <button
            type="button"
            className="icon-button"
            aria-label="Your account"
            onClick={() => dispatch(openAccountModal())}
          >
            <i className="bi bi-person" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            className="button button-secondary"
            onClick={() => dispatch(openAuthModal())}
          >
            Log in
          </button>
        )}
      </nav>
    </header>
  );
};

export default Header;
