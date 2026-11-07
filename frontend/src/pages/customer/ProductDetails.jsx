import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Loader from "../../components/common/Loader";
import PageTitle from "../../components/common/PageTitle";
import { getProductById } from "../../services/productService";
import { formatCurrency } from "../../utils/formatCurrency";

function ProductDetails() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setLoading(true);
      setError("");
      try {
        const data = await getProductById(slug);
        const result = data.product || data.data || data;
        if (isMounted) setProduct(result);
      } catch (err) {
        if (isMounted) setError(err.response?.data?.message || "Could not load this product.");
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadProduct();
    return () => { isMounted = false; };
  }, [slug]);

  if (loading) return <Loader message="Loading product details..." />;
  if (error) return <p className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p>;
  if (!product) return <p className="text-gray-600">Product not found.</p>;

  return (
    <section className="mx-auto max-w-3xl">
      <Link to="/products" className="mb-5 inline-block text-sm font-medium text-pink-700 hover:underline">← Back to products</Link>
      <div className="grid overflow-hidden rounded-2xl border border-pink-100 bg-white md:grid-cols-2">
        <div className=" h-[350px] min-h-[200px] bg-pink-50 text-8xl rounded-2xl" aria-hidden="true"><img className="object-cover rounded-2xl"  src={product.thumbnail} alt={product.description} /></div>
        <div className="p-6">
          <PageTitle title={product.title || "Product details"} />
          <p className="text-2xl font-bold text-pink-700">{formatCurrency(product.price)}</p>
          <p className="mt-4 leading-7 text-gray-600">{product.description || "No description available."}</p>
          {product.category && <p className="mt-4 text-sm text-gray-500">Category: {product.category}</p>}
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
