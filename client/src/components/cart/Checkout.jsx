import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import api, { getErrorMessage } from "../../api/client";
import useAddresses, { formatAddress } from "../../hooks/useAddresses";
import { closeCart, emptyCart, selectCartTotal } from "../../store/cartSlice";
import { formatPrice } from "../../utils/format";
import Loader from "../ui/Loader";
import AddressForm from "./AddressForm";

const paymentMethods = [
  { value: "COD", label: "Cash on delivery" },
  { value: "ONLINE", label: "Online payment" },
];

const Checkout = ({ onBack }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const total = useSelector(selectCartTotal);
  const { addresses, loading, addAddress } = useAddresses();

  const [addressId, setAddressId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);

  // One key for this checkout. If the button is clicked twice or the
  // request is retried, the server returns the same order instead of two.
  const orderKey = useRef(crypto.randomUUID());

  const selectedId = addressId || addresses[0]?.id;

  const handleAddressSaved = (address) => {
    addAddress(address);
    setAddressId(address.id);
    setShowForm(false);
  };

  const placeOrder = async () => {
    setPlacing(true);
    setError(null);
    try {
      await api.post(
        "/orders",
        { addressId: selectedId, paymentMethod },
        { headers: { "Idempotency-Key": orderKey.current } }
      );
      dispatch(emptyCart());
      dispatch(closeCart());
      navigate("/orders");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="checkout">
      <div className="checkout-body">
        <section>
          <h3 className="checkout-heading">Deliver to</h3>

          {addresses.map((address) => (
            <label key={address.id} className="choice">
              <input
                type="radio"
                name="address"
                checked={address.id === selectedId}
                onChange={() => setAddressId(address.id)}
              />
              <span>
                {formatAddress(address)}
                <br />
                <span className="text-soft">Phone {address.phone}</span>
              </span>
            </label>
          ))}

          {showForm || addresses.length === 0 ? (
            <AddressForm
              onSaved={handleAddressSaved}
              onCancel={addresses.length > 0 ? () => setShowForm(false) : null}
            />
          ) : (
            <button type="button" className="link-button" onClick={() => setShowForm(true)}>
              Add another address
            </button>
          )}
        </section>

        <section>
          <h3 className="checkout-heading">Pay with</h3>
          {paymentMethods.map((method) => (
            <label key={method.value} className="choice">
              <input
                type="radio"
                name="payment"
                checked={paymentMethod === method.value}
                onChange={() => setPaymentMethod(method.value)}
              />
              <span>{method.label}</span>
            </label>
          ))}
        </section>
      </div>

      <div className="cart-foot">
        {error && <p className="form-error">{error}</p>}
        <div className="cart-total">
          <span>Total</span>
          <span className="price">{formatPrice(total)}</span>
        </div>
        <button
          type="button"
          className="button button-primary button-full"
          disabled={placing || !selectedId}
          onClick={placeOrder}
        >
          {placing ? "Placing order" : "Place order"}
        </button>
        <button
          type="button"
          className="button button-secondary button-full"
          disabled={placing}
          onClick={onBack}
        >
          Back to cart
        </button>
      </div>
    </div>
  );
};

export default Checkout;
