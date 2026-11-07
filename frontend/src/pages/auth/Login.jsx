
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import PageTitle from "../../components/common/PageTitle";
import { useAuth } from "../../context/AuthContext";

function Login() {
  const { login, user, authLoading } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle login form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setIsSubmitting(true);

    try {
      const loggedInUser = await login(formData);

      // Return user to the page they originally wanted to visit
      const redirectPath = location.state?.from?.pathname;

      if (redirectPath && redirectPath !== "/login") {
        navigate(redirectPath, { replace: true });
      } else if (loggedInUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Wait until existing authentication has been checked
  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-gray-600">Checking authentication...</p>
      </div>
    );
  }

  // Already logged-in users should not see the login form
if (user) {
  const destination =
    location.state?.from?.pathname ||
    (user.role === "admin" ? "/admin" : "/");

  return <Navigate to={destination} replace />;
}

  return (
    <section className="mx-auto mt-12 max-w-md rounded-xl border border-pink-100 bg-white p-6 shadow-sm">

      <PageTitle
        title="Login"
        subtitle="Welcome back! Please log in to your account."
      />

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Email Address
          </label>

          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
            autoComplete="email"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
          />
        </div>

        {/* Password */}
        <div>
          <label
            htmlFor="password"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Password
          </label>

          <input
            id="password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
            autoComplete="current-password"
            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100"
          />
        </div>

        {/* Error message */}
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-pink-600 px-4 py-3 font-semibold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Logging in..." : "Login"}
        </button>

      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Don't have an account?{" "}
        <Link
          to="/register"
          className="font-semibold text-pink-700 hover:underline"
        >
          Register here
        </Link>
      </p>

    </section>
  );
}

export default Login;
