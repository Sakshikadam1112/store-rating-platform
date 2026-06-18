import { useState, useCallback } from 'react';

/**
 * usePagination hook
 */
export default function usePagination(initial = { page: 1, limit: 10, total: 0 }) {
  const [page, setPage] = useState(initial.page);
  const [limit, setLimit] = useState(initial.limit);
  const [total, setTotal] = useState(initial.total);

  const setFromServer = useCallback((meta) => {
    setPage(meta.page || 1);
    setLimit(meta.limit || 10);
    setTotal(meta.total || 0);
  }, []);

  const next = useCallback(() => setPage((p) => p + 1), []);
  const prev = useCallback(() => setPage((p) => Math.max(1, p - 1)), []);
  const go = useCallback((p) => setPage(Math.max(1, p)), []);

  return { page, limit, total, setPage: go, setLimit, setFromServer, next, prev };
}
