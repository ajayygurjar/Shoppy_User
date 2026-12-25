import { useDispatch, useSelector } from "react-redux";
import { changeQuantity } from "../../store/cartSlice";
import { formatPrice } from "../../utils/format";
import { getTintClass } from "../../utils/tints";
import Stepper from "../ui/Stepper";

const MAX_PER_PRODUCT = 10;

const CartItem = ({ item }) => {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.catalog.categories);
  const { product, quantity } = item;

  const setQuantity = (value) => {
    dispatch(changeQuantity({ product, quantity: value }));
  };

  // cart items from the server do not carry the category, so use the first tint
  const tint = product.category
    ? getTintClass(categories, product.category.id)
    : "tint-1";

  return (
    <li className="cart-item">
      <div className={`cart-item-photo ${tint}`}>
        <img className="product-photo" src={product.imageUrl} alt="" />
      </div>

      <div className="cart-item-text">
        <strong>{product.title}</strong>
        <span className="price">{formatPrice(product.price)}</span>
        <Stepper
          value={quantity}
          max={Math.min(product.stock, MAX_PER_PRODUCT)}
          onChange={setQuantity}
        />
      </div>

      <button
        type="button"
        className="icon-button"
        aria-label={`Remove ${product.title}`}
        onClick={() => setQuantity(0)}
      >
        <i className="bi bi-trash" />
      </button>
    </li>
  );
};

export default CartItem;
