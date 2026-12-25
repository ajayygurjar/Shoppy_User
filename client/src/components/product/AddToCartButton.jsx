import { useDispatch, useSelector } from "react-redux";
import { changeQuantity, openCart, selectQuantityOf } from "../../store/cartSlice";

// Adds one more of the product to the cart.
// With openAfter the cart drawer opens too, which is what "Buy now" does.
const AddToCartButton = ({
  product,
  label = "Add to cart",
  className = "button button-secondary button-small",
  openAfter = false,
}) => {
  const dispatch = useDispatch();
  const inCart = useSelector(selectQuantityOf(product.id));

  const isSoldOut = product.stock === 0;
  const hasAllStock = inCart >= product.stock;

  const handleClick = async () => {
    if (!hasAllStock) {
      await dispatch(changeQuantity({ product, quantity: inCart + 1 }));
    }
    if (openAfter) {
      dispatch(openCart());
    }
  };

  return (
    <button
      type="button"
      className={className}
      disabled={isSoldOut || (hasAllStock && !openAfter)}
      onClick={handleClick}
    >
      {isSoldOut ? "Sold out" : label}
    </button>
  );
};

export default AddToCartButton;
