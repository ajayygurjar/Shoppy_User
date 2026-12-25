import { useState } from "react";
import { Offcanvas } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { openAuthModal } from "../../store/authSlice";
import { closeCart, selectCartCount, selectCartTotal } from "../../store/cartSlice";
import { formatPrice } from "../../utils/format";
import Message from "../ui/Message";
import CartItem from "./CartItem";
import Checkout from "./Checkout";

const CartDrawer = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const { items, isOpen, error } = useSelector((state) => state.cart);
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);
  const [isCheckout, setIsCheckout] = useState(false);

  const close = () => {
    dispatch(closeCart());
    setIsCheckout(false);
  };

  const startCheckout = () => {
    if (!user) {
      close();
      dispatch(openAuthModal());
      return;
    }
    setIsCheckout(true);
  };

  const browseProducts = () => {
    close();
    navigate("/products");
  };

  const showCheckout = isCheckout && items.length > 0;

  let title = "Your cart";
  if (showCheckout) title = "Checkout";
  else if (count > 0) title = `Your cart (${count})`;

  return (
    <Offcanvas show={isOpen} onHide={close} placement="end" className="cart-drawer">
      <Offcanvas.Header closeButton>
        <Offcanvas.Title>{title}</Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body>
        {items.length === 0 && (
          <Message title="Your cart is empty" text="Add a product and it shows up here.">
            <button type="button" className="button button-primary" onClick={browseProducts}>
              Browse products
            </button>
          </Message>
        )}

        {showCheckout && <Checkout onBack={() => setIsCheckout(false)} />}

        {items.length > 0 && !showCheckout && (
          <div className="checkout">
            <ul className="cart-items">
              {items.map((item) => (
                <CartItem key={item.product.id} item={item} />
              ))}
            </ul>

            <div className="cart-foot">
              {error && <p className="form-error">{error}</p>}
              <div className="cart-total">
                <span>Total</span>
                <span className="price">{formatPrice(total)}</span>
              </div>
              <button
                type="button"
                className="button button-primary button-full"
                onClick={startCheckout}
              >
                {user ? "Checkout" : "Log in to checkout"}
              </button>
            </div>
          </div>
        )}
      </Offcanvas.Body>
    </Offcanvas>
  );
};

export default CartDrawer;
