import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const STORAGE_TOKEN_KEY = 'swiftparcel_token';
const STORAGE_USER_KEY = 'swiftparcel_customer';

function readStoredCustomer() {
  try {
    const raw = localStorage.getItem(STORAGE_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY) || null);
  const [customer, setCustomer] = useState(() => readStoredCustomer());

  const role = customer?.role || null;

  function login(nextToken, nextCustomer) {
    localStorage.setItem(STORAGE_TOKEN_KEY, nextToken);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(nextCustomer));
    setToken(nextToken);
    setCustomer(nextCustomer);
  }

  function logout() {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setCustomer(null);
  }

  return (
    <AuthContext.Provider value={{ customer, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
