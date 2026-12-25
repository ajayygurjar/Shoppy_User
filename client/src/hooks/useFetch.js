import { useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";

// Loads data from the api and tells the component what state it is in.
// usage: const { data, loading, error } = useFetch("/products", { limit: 8 })
const useFetch = (path, params) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // params is a new object on every render, so compare it as text
  const paramsKey = JSON.stringify(params || {});

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    api
      .get(path, { params: JSON.parse(paramsKey) })
      .then((response) => {
        if (!cancelled) setData(response.data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [path, paramsKey]);

  return { data, loading, error };
};

export default useFetch;
