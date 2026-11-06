
import { useEffect, useState } from "react";
import PageTitle from "../../components/common/PageTitle";
import Loader from "../../components/common/Loader";
import ProductGrid from "../../components/products/ProductGrid";
import { getAllProducts } from "../../services/productService";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProducts() {
      try {
        const data = await getAllProducts();

        const list = Array.isArray(data)
          ? data
          : data.allProducts || [];

        if (isMounted) {
          setProducts(list);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Could not load products. Check that your backend is running."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section>
      <PageTitle
        title="Our Ice Creams"
        subtitle="Browse the flavours currently available."
      />

      {loading && <Loader message="Loading products..." />}

      {error && (
        <p className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </p>
      )}

      {!loading && !error && (
        <ProductGrid products={products} />
      )}
    </section>
  );
}

export default Products;
