
import { useState } from "react";
import { Link } from "react-router-dom";

import PageTitle from "../../components/common/PageTitle";
import Loader from "../../components/common/Loader";

import { useCart } from "../../context/CartContext";
import { formatCurrency } from "../../utils/formatCurrency";

function Cart() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    cartLoading,
    cartError,
    changeCartQuantity,
    removeProductFromCart,
    emptyCart,
  } = useCart();

  const [busyProductId, setBusyProductId] = useState(null);
  const [isClearing, setIsClearing] = useState(false);
  const [actionError, setActionError] = useState("");

  // Update product quantity
  const handleQuantityChange = async (productId, quantity) => {
    setBusyProductId(productId);
    setActionError("");

    try {
      await changeCartQuantity(productId, quantity);
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
          "Could not update product quantity."
      );
    } finally {
      setBusyProductId(null);
    }
  };

  // Remove product from cart
  const handleRemoveItem = async (productId) => {
    setBusyProductId(productId);
    setActionError("");

    try {
      await removeProductFromCart(productId);
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
          "Could not remove product from cart."
      );
    } finally {
      setBusyProductId(null);
    }
  };

  // Clear entire cart
  const handleClearCart = async () => {
    setIsClearing(true);
    setActionError("");

    try {
      await emptyCart();
    } catch (error) {
      setActionError(
        error.response?.data?.message ||
          "Could not clear your cart."
      );
    } finally {
      setIsClearing(false);
    }
  };

  // Loading state
  if (cartLoading) {
    return <Loader message="Loading your cart..." />;
  }

  // Empty cart state
  if (cartItems.length === 0) {
    return (
      <section>
        <PageTitle
          title="Your Cart"
          subtitle="Review the products you want to order."
        />

        <div className="rounded-2xl border border-pink-100 bg-white px-6 py-14 text-center shadow-sm">
          <div className="mb-4 text-5xl">🛒</div>

          <h2 className="text-xl font-bold text-gray-800">
            Your cart is empty
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Looks like you haven't added any delicious treats yet.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-block rounded-lg bg-pink-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-pink-700"
          >
            Browse Products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <PageTitle
        title="Your Cart"
        subtitle="Review your selected ice creams before checkout."
      />

      {(cartError || actionError) && (
        <p className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {actionError || cartError}
        </p>
      )}

      <div className="grid items-start gap-8 lg:grid-cols-3">

        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">

          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-600">
              {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
            </p>

            <button
              type="button"
              onClick={handleClearCart}
              disabled={isClearing || busyProductId !== null}
              className="text-sm font-medium text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isClearing ? "Clearing..." : "Clear Cart"}
            </button>
          </div>

          {cartItems.map((item) => {
            const product = item.product;

            // Handle a product that may no longer exist
            if (!product) {
              return null;
            }

            const productId = product._id;
            const itemSubtotal = product.price * item.quantity;
            const isBusy = busyProductId === productId;

            return (
              <div
                key={productId}
                className="flex flex-col gap-4 rounded-xl border border-pink-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                {/* Product Image */}
                <Link
                  to={`/products/${product.slug}`}
                  className="h-28 w-full shrink-0 overflow-hidden rounded-lg bg-pink-50 sm:w-28"
                >
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="h-full w-full object-cover"
                  />
                </Link>

                {/* Product Information */}
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/products/${product.slug}`}
                    className="font-semibold text-gray-800 transition hover:text-pink-700"
                  >
                    {product.title}
                  </Link>

                  <p className="mt-1 text-sm text-gray-500">
                    {formatCurrency(product.price)} each
                  </p>

                  <p className="mt-2 font-semibold text-pink-700">
                    {formatCurrency(itemSubtotal)}
                  </p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleQuantityChange(productId, item.quantity - 1)
                    }
                    disabled={isBusy || item.quantity <= 1 || isClearing}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-lg transition hover:bg-pink-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={`Decrease quantity of ${product.title}`}
                  >
                    -
                  </button>

                  <span className="min-w-6 text-center font-medium">
                    {item.quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      handleQuantityChange(productId, item.quantity + 1)
                    }
                    disabled={isBusy || item.quantity >= 50 || isClearing}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-lg transition hover:bg-pink-50 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label={`Increase quantity of ${product.title}`}
                  >
                    +
                  </button>
                </div>

                {/* Remove Button */}
                <button
                  type="button"
                  onClick={() => handleRemoveItem(productId)}
                  disabled={isBusy || isClearing}
                  className="text-left text-sm font-medium text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-center"
                >
                  {isBusy ? "Updating..." : "Remove"}
                </button>
              </div>
            );
          })}

          <Link
            to="/products"
            className="inline-block pt-2 text-sm font-medium text-pink-700 hover:underline"
          >
            ← Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <aside className="rounded-xl border border-pink-100 bg-white p-6 shadow-sm lg:sticky lg:top-6">
          <h2 className="text-lg font-bold text-gray-800">
            Order Summary
          </h2>

          <div className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Total Items</span>
              <span>{cartCount}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>{formatCurrency(cartSubtotal)}</span>
            </div>

            <div className="border-t border-gray-100 pt-4">
              <div className="flex justify-between text-base font-bold text-gray-800">
                <span>Subtotal</span>
                <span className="text-pink-700">
                  {formatCurrency(cartSubtotal)}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-5 text-gray-500">
            Delivery charges will be calculated during checkout.
          </p>

          <Link
            to="/checkout"
            className="mt-6 block w-full rounded-lg bg-pink-600 px-5 py-3 text-center text-sm font-semibold text-white transition hover:bg-pink-700"
          >
            Proceed to Checkout
          </Link>
        </aside>
      </div>
    </section>
  );
}

export default Cart;
