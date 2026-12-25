import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { selectStore } from "../../store/catalogSlice";

const Footer = () => {
  const store = useSelector(selectStore);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // there is no newsletter service yet, this only confirms on screen
  const submitNewsletter = (event) => {
    event.preventDefault();
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="footer">
      <div className="footer-columns">
        <div className="footer-brand">
          <h3>{store.name}</h3>
          {store.tagline && <p>{store.tagline}</p>}
        </div>

        {store.supportEmail && (
          <div>
            <h4>Contact</h4>
            <p>
              <a href={`mailto:${store.supportEmail}`}>{store.supportEmail}</a>
            </p>
          </div>
        )}

        <div>
          <h4>Pages</h4>
          <ul>
            <li>
              <Link to="/about">About</Link>
            </li>
            <li>
              <Link to="/products">All products</Link>
            </li>
            <li>
              <Link to="/orders">Orders</Link>
            </li>
          </ul>
        </div>

        <div>
          <h4>New arrivals by email</h4>
          {subscribed ? (
            <p>Subscribed. Thank you.</p>
          ) : (
            <form className="footer-form" onSubmit={submitNewsletter}>
              <input
                type="email"
                aria-label="Your email"
                placeholder="Your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <button type="submit" className="button button-light">
                Subscribe
              </button>
            </form>
          )}
        </div>
      </div>

      <p className="footer-legal">
        &copy; {new Date().getFullYear()} {store.name}. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
