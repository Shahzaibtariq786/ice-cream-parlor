
import { createBrowserRouter } from "react-router-dom";

import CustomerLayout from "../layouts/CustomerLayout";
import AdminLayout from "../layouts/AdminLayout";

import Home from "../pages/customer/Home";
import Products from "../pages/customer/Products";
import ProductDetails from "../pages/customer/ProductDetails";
import Cart from "../pages/customer/Cart";
import Checkout from "../pages/customer/Checkout";
import MyOrders from "../pages/customer/MyOrders";
import OrderConfirmation from "../pages/customer/OrderConfirmation";
import TrackOrder from "../pages/customer/TrackOrder";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import Dashboard from "../pages/admin/Dashboard";
import ManageProducts from "../pages/admin/ManageProducts";
import ManageOrders from "../pages/admin/ManageOrders";
import OrderDetails from "../pages/admin/OrderDetails";

import { RequireAuth } from "../context/AuthContext";
import AdminProductDetails from "../components/admin/products/AdminProductDetails";
import AddProduct from "../components/admin/products/AddProduct"
import EditProduct from "../components/admin/products/EditProduct";
const router = createBrowserRouter([
  {
    path: "/",
    element: <CustomerLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "products", element: <Products /> },
      { path: "products/:slug", element: <ProductDetails /> },

      { path: "cart", element: <Cart /> },
      { path: "checkout", element: <Checkout /> },
      { path: "order-confirmation", element: <OrderConfirmation /> },
      { path: "track-order", element: <TrackOrder /> },
      { path: "track-order/:orderNumber", element: <TrackOrder /> },
      {
        element: <RequireAuth />,
        children: [{ path: "my-orders", element: <MyOrders /> }],
      },
    ],
  },

  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },

  // Admin-only routes
  {
    path: "/admin",
    element: <RequireAuth allowedRoles={["admin"]} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: "products", element: <ManageProducts /> },
          { path: "products/:id", element: <AdminProductDetails/> },
          { path: "products/create-product", element: <AddProduct/> },
          { path: "products/edit/:id", element: <EditProduct/> },
          { path: "orders", element: <ManageOrders /> },  
          { path: "orders/:id", element: <OrderDetails /> },
        ],
      },
    ],
  },

  {
    path: "*",
    element: (
      <main className="mx-auto max-w-3xl px-5 py-20 text-center">
        <h1 className="text-3xl font-bold">
          404 - Page not found
        </h1>

        <a
          className="mt-4 inline-block text-pink-700 underline"
          href="/"
        >
          Return home
        </a>
      </main>
    ),
  },
]);

export default router;
