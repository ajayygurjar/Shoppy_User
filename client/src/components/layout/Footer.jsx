import { useState } from "react";
import { Link } from "react-router-dom";

const Footer = () => {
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
          <h3>Shoppy</h3>
          <p>
            Headphones, earbuds, speakers and smart watches, delivered to your
            door.
          </p>
        </div>

        <div>
          <h4>Contact</h4>
          <p>support@shoppy.com</p>
          <p>+123-456-7890</p>
        </div>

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
        &copy; {new Date().getFullYear()} Shoppy. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
