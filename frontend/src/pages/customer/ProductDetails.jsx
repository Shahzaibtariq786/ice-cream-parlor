import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loader from "../../components/common/Loader";
import PageTitle from "../../components/common/PageTitle";
import { getProductBySlug } from "../../services/productService";
import { useCart } from "../../context/CartContext";
import { formatCurrency } from "../../utils/formatCurrency";
import default_thumbnail from "../../assets/products/defaults/default-product-img.jpg";
function ProductDetails() {
  const { slug } = useParams();
const { addProductToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [productQuantity, setProductQuantity] = useState(1);
  const [error, setError] = useState("");
  const [cartMessage, setCartMessage] = useState("");
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  // Fetch product details
  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setLoading(true);
      setError("");
      setProduct(null);
      setProductQuantity(1);
      setCartMessage("");

      try {
        const data = await getProductBySlug(slug);
        const result = data.product || data.data || data;

        if (isMounted) {
          setProduct(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Could not load this product.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Increase quantity
  const increment = () => {
    setProductQuantity((prevValue) =>
      prevValue < 50 ? prevValue + 1 : prevValue,
    );
  };

  // Decrease quantity
  const decrement = () => {
    setProductQuantity((prevValue) =>
      prevValue > 1 ? prevValue - 1 : prevValue,
    );
  };

  // Add product to cart
const handleAddToCart = async () => {
  setIsAddingToCart(true);
  setCartMessage("");

  try {
    await addProductToCart(product._id, productQuantity);

    setCartMessage("Product added to cart successfully.");
  } catch (err) {
    setCartMessage(
      err.response?.data?.message ||
      "Could not add this product to cart."
    );
  } finally {
    setIsAddingToCart(false);
  }
};

  if (loading) {
    return <Loader message="Loading product details..." />;
  }

  if (error) {
    return <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>;
  }

  if (!product) {
    return <p className="text-gray-600">Product not found.</p>;
  }

  return (
    <section className="mx-auto max-w-3xl">
      <Link
        to="/products"
        className="mb-5 inline-block text-sm font-medium text-pink-700 hover:underline"
      >
        ← Back to products
      </Link>

      <div className="grid overflow-hidden rounded-2xl border border-pink-100 bg-white md:grid-cols-2">
        {/* Product Image */}
        <div className="h-[350px] min-h-[200px] rounded-2xl bg-pink-50">
          <img
            className="h-full w-full rounded-2xl object-cover"
            src={product.thumbnail ? product.thumbnail : default_thumbnail}
            alt={product.title}
          />
        </div>

        {/* Product Information */}
        <div className="p-6">
          <PageTitle title={product.title || "Product details"} />

          <p className="text-2xl font-bold text-pink-700">
            {formatCurrency(product.price)}
          </p>

          <p className="mt-4 leading-7 text-gray-600">
            {product.description || "No description available."}
          </p>

          {product.category && (
            <p className="mt-4 text-sm text-gray-500">
              Category: {product.category}
            </p>
          )}

          {/* Quantity and Add to Cart */}
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                className="quantityBtn"
                onClick={decrement}
                disabled={productQuantity <= 1}
              >
                -
              </button>

              <span className="inline-block border px-4 py-2 text-xl">
                {productQuantity}
              </span>

              <button
                className="quantityBtn"
                onClick={increment}
                disabled={productQuantity >= 50}
              >
                +
              </button>
            </div>
<button
  onClick={handleAddToCart}
  disabled={isAddingToCart}
>
  {isAddingToCart ? "Adding..." : "Add to Cart"}
</button>
          </div>

          {/* Cart Feedback */}
          {cartMessage && (
            <p className="mt-4 text-sm text-gray-700">{cartMessage}</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
