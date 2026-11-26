
import { createContext, useContext, useEffect, useState } from "react";
import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentUser,
} from "../services/authService";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Extract user from API response
  const extractUser = (response) => {
    return (
      response?.user ||
      response?.data?.user ||
      response?.currentUser ||
      null
    );
  };

  // Check existing authentication
  const checkAuth = async () => {
    try {
      const response = await getCurrentUser();
      const currentUser = extractUser(response);

      setUser(currentUser);
      return currentUser;
    } catch (error) {
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  };

  // Check authentication when application loads
  useEffect(() => {
    checkAuth();
  }, []);

  // Login
  const login = async (credentials) => {
    await loginUser(credentials);

    // Retrieve the authenticated user using the newly set cookie
    const response = await getCurrentUser();
    const currentUser = extractUser(response);

    if (!currentUser) {
      throw new Error("Login succeeded, but user information could not be retrieved.");
    }

    setUser(currentUser);
    return currentUser;
  };


  // Register a new customer
  const register = async (userData) => {
    // Create the account and receive the authentication cookie
    await registerUser(userData);

    // Retrieve the newly registered user
    const response = await getCurrentUser();
    const currentUser = extractUser(response);

    if (!currentUser) {
      throw new Error(
        "Registration succeeded, but user information could not be retrieved."
      );
    }

    // Update global authentication state
    setUser(currentUser);

    return currentUser;
  };


  // Logout
  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

const value = {
  user,
  authLoading,
  isAuthenticated: Boolean(user),
  login,
  register,
  logout,
  checkAuth,
};

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}

// Protected route
export function RequireAuth({ allowedRoles }) {
  const { user, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Checking authentication...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
