
import { Link } from "react-router-dom";
import { formatCurrency } from "../../utils/formatCurrency";
import default_thumbnail from "../../assets/products/defaults/default-product-img.jpg"
function ProductCard({ product }) {
  if (!product) return null;

  return (
    <article className="overflow-hidden rounded-xl border border-pink-100 bg-white shadow-sm">
      <div className="aspect-[4/3] overflow-hidden bg-pink-50">
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt={product.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl">
              <img
            src={default_thumbnail}
            alt={product.title}
            className="h-full w-full object-cover"
          />
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {product.title}
        </h3>

        {product.description && (
          <p className="mt-1 line-clamp-2 text-sm text-gray-600">
            {product.description}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-bold text-pink-700">
            {formatCurrency(product.price)}
          </span>

          <Link
            to={`/products/${product.slug}`}
            className="rounded-lg bg-pink-600 px-3 py-2 text-sm font-medium text-white hover:bg-pink-700"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
 