import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { api } from "./api";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check whether the browser has a valid session.
  const refreshUser = useCallback(async () => {
    try {
      const user = await api.getMe();
      setCurrentUser(user);
      return user;
    } catch (err) {
      if (err.status === 401) {
        setCurrentUser(null);
        return null;
      }

      throw err;
    }
  }, []);

  // Restore the student when React starts.
  useEffect(() => {
    let active = true;

    api
      .getMe()
      .then((user) => {
        if (active) setCurrentUser(user);
      })
      .catch((err) => {
        if (active && err.status === 401) {
          setCurrentUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Login using credentials.
  const login = useCallback(async (email, password) => {
    await api.login({ email, password });

    const user = await api.getMe();

    setCurrentUser(user);
    return user;
  }, []);

  // Register a new student and establish a session.
  const register = useCallback(async (data) => {
    await api.register(data);

    const user = await api.getMe();

    setCurrentUser(user);
    return user;
  }, []);

  // Logout and revoke the server-side session.
  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      setCurrentUser(null);
    }
  }, []);

  return (
    <UserContext.Provider
      value={{
        currentUser,
        loading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUser must be used inside UserProvider");
  }

  return context;
}
