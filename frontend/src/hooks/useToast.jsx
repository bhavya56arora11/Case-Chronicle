// frontend/src/hooks/useToast.js
import { useState, useCallback, createContext, useContext } from 'react';

const TOAST_LIMIT = 3;
const TOAST_REMOVE_DELAY = 5000;

let count = 0;
const genId = () => {
  count = (count + 1) % Number.MAX_VALUE;
  return count.toString();
};

const toastTimeouts = new Map();

const addToRemoveQueue = (toastId, onRemove) => {
  if (toastTimeouts.has(toastId)) return;

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId);
    onRemove(toastId);
  }, TOAST_REMOVE_DELAY);

  toastTimeouts.set(toastId, timeout);
};

// Create a context for toast state
const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((toastId) => {
    setToasts((prev) => prev.filter((t) => t.id !== toastId));
  }, []);

  const toast = useCallback(
    ({ title, description, variant = 'default', action, ...props }) => {
      const id = genId();

      const newToast = {
        id,
        title,
        description,
        variant,
        action,
        ...props,
      };

      setToasts((prev) => {
        const updated = [newToast, ...prev].slice(0, TOAST_LIMIT);
        return updated;
      });

      addToRemoveQueue(id, removeToast);

      return {
        id,
        dismiss: () => removeToast(id),
        update: (props) => {
          setToasts((prev) =>
            prev.map((t) => (t.id === id ? { ...t, ...props } : t))
          );
        },
      };
    },
    [removeToast]
  );

  // Convenience methods
  const success = useCallback(
    (title, description) => toast({ title, description, variant: 'success' }),
    [toast]
  );

  const error = useCallback(
    (title, description) => toast({ title, description, variant: 'error' }),
    [toast]
  );

  const info = useCallback(
    (title, description) => toast({ title, description, variant: 'info' }),
    [toast]
  );

  const warning = useCallback(
    (title, description) => toast({ title, description, variant: 'warning' }),
    [toast]
  );

  const value = {
    toasts,
    toast,
    success,
    error,
    info,
    warning,
    dismiss: removeToast,
  };

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};