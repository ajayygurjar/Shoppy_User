import { useEffect, useState } from "react";
import api from "../api/client";

// The saved delivery addresses of the logged in user.
const useAddresses = () => {
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/addresses")
      .then((response) => setAddresses(response.data))
      .catch(() => setAddresses([]))
      .finally(() => setLoading(false));
  }, []);

  const addAddress = (address) => {
    setAddresses((current) => [...current, address]);
  };

  const removeAddress = async (id) => {
    await api.delete(`/addresses/${id}`);
    setAddresses((current) => current.filter((address) => address.id !== id));
  };

  return { addresses, loading, addAddress, removeAddress };
};

export function formatAddress(address) {
  return [address.line1, address.line2, address.city, `${address.state} ${address.pincode}`]
    .filter(Boolean)
    .join(", ");
}

export default useAddresses;
