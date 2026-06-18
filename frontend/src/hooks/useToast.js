import { useCallback, useState } from 'react';

/**
 * Simple toast queue hook
 */
export default function useToast() {
  const [toasts, setToasts] = useState([]);
  const add = useCallback((message, type = 'info', ttl = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    if (ttl > 0) setTimeout(() => setToasts((t) => t.filter(x => x.id !== id)), ttl);
    return id;
  }, []);
  const remove = useCallback((id) => setToasts((t) => t.filter(x => x.id !== id)), []);
  return { toasts, add, remove };
}
