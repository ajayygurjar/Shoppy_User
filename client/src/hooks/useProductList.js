import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/client";

// Loads products page by page. Call loadMore() to add the next page
// and reload() to start again from the first page.
// filters can hold { category, search, limit }
const useProductList = (filters) => {
  const [items, setItems] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const filtersKey = JSON.stringify(filters || {});

  const loadPage = useCallback(
    async (cursor) => {
      setLoading(true);
      setError(null);
      try {
        const params = { ...JSON.parse(filtersKey), cursor };
        const response = await api.get("/products", { params });
        setItems((current) =>
          cursor ? [...current, ...response.data.items] : response.data.items
        );
        setNextCursor(response.data.nextCursor);
        setTotal(response.data.total);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [filtersKey]
  );

  // start again from the first page whenever the filters change
  useEffect(() => {
    setItems([]);
    loadPage(undefined);
  }, [loadPage]);

  return {
    items,
    total,
    loading,
    error,
    hasMore: Boolean(nextCursor),
    loadMore: () => loadPage(nextCursor),
    reload: () => loadPage(undefined),
  };
};

export default useProductList;
