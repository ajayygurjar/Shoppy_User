import { useState } from "react";
import { Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import useAddresses, { formatAddress } from "../../hooks/useAddresses";
import { closeAccountModal, signOut } from "../../store/authSlice";
import AddressForm from "../cart/AddressForm";

const AddressBook = () => {
  const { addresses, loading, addAddress, removeAddress } = useAddresses();
  const [showForm, setShowForm] = useState(false);

  const handleSaved = (address) => {
    addAddress(address);
    setShowForm(false);
  };

  if (loading) return null;

  return (
    <section className="account-section">
      <h3 className="checkout-heading">Delivery addresses</h3>

      {addresses.length === 0 && !showForm && (
        <p className="text-soft">No address saved yet.</p>
      )}

      <ul className="address-list">
        {addresses.map((address) => (
          <li key={address.id}>
            <span>
              {formatAddress(address)}
              <br />
              <span className="text-soft">Phone {address.phone}</span>
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label="Delete address"
              onClick={() => removeAddress(address.id)}
            >
              <i className="bi bi-trash" />
            </button>
          </li>
        ))}
      </ul>

      {showForm ? (
        <AddressForm onSaved={handleSaved} onCancel={() => setShowForm(false)} />
      ) : (
        <button type="button" className="link-button" onClick={() => setShowForm(true)}>
          Add an address
        </button>
      )}
    </section>
  );
};

const AccountModal = () => {
  const dispatch = useDispatch();
  const { user, isAccountModalOpen } = useSelector((state) => state.auth);

  if (!user) return null;

  return (
    <Modal show={isAccountModalOpen} onHide={() => dispatch(closeAccountModal())} centered>
      <Modal.Header closeButton>
        <Modal.Title>Your account</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p className="account-name">{user.name || user.email}</p>
        {user.name && <p className="text-soft">{user.email}</p>}

        {/* the address book loads only while the modal is open */}
        {isAccountModalOpen && <AddressBook />}

        <button
          type="button"
          className="button button-secondary button-full"
          onClick={() => dispatch(signOut())}
        >
          Log out
        </button>
      </Modal.Body>
    </Modal>
  );
};

export default AccountModal;
