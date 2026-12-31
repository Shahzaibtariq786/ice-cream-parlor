import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductBySlug } from "../../../services/productService";
import Card from "../../common/Card";
import Badge from "../../common/Badge";
import OutlineHeading from "../../common/OutlineHeading";
import {
  ArrowLeftIcon,
  EditIcon,
  BanIcon,
  CheckCircleIcon,
  TrashIcon,
  TrendingUpIcon,
} from "../../common/Icons";
import Breadcrumbs from "../../common/Breadcrumbs";
// Amounts in Pakistani Rupees, e.g. Rs 1,300
const formatRs = (amount) =>
  `Rs ${Number(amount || 0).toLocaleString("en-PK")}`;

const dateFormatter = new Intl.DateTimeFormat("en-PK", {
  timeZone: "Asia/Karachi",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

// Never throws on a missing / invalid date
function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}

/* TEMPORARY sample numbers for the Performance strip.
   TODO: replace with real data (rolling 30-day sales for this product) when the API exists. */
const SAMPLE_PERFORMANCE = { unitsSold: 142, revenue: 92300, orders: 68 };

// Small labelled box used in the Overview and Performance cards
function InfoTile({ label, children }) {
  return (
    <div className="min-w-0 rounded-tile border-2 border-edge bg-tile p-3">
      <p className="text-label-sm tracking-wide text-muted uppercase">
        {label}
      </p>
      <div className="mt-1 text-body-md font-bold text-strong">{children}</div>
    </div>
  );
}

function AdminProductDetails() {
  const { id } = useParams();
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setLoading(true);
      setError("");

      try {
        const res = await getProductBySlug(id);

        if (!isMounted) return;

        setProductData(res?.product ?? null);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load product.",
        );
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
  }, [id]);

  // TODO: connect later, e.g. updateProduct(id, { isActive: !product.isActive })
  function handleToggleActive() {}

  // TODO: connect later: confirm, then deleteProduct(id) and navigate to /admin/products
  function handleDelete() {}

  const product = productData;

  return (
    <section className="space-y-6">
      {loading && <p className="card p-5 text-muted">Loading product...</p>}

      {!loading && error && (
        <p className="rounded-card border-2 border-edge bg-status-danger-bg p-5 font-medium text-status-danger">
          {error}
        </p>
      )}

      {!loading && !error && !product && (
        <p className="card p-5 text-muted">Product not found.</p>
      )}

      {!loading && !error && product && (
        <>
          {/* Header */}
          <div className="space-y-3">
            <Breadcrumbs
              prevPage="/admin/products"
              backPageLabel="Back to Products"
              currentPage={product.title}
            />
            <div className="flex flex-wrap items-center gap-3">
              <OutlineHeading as="h1" className="break-words">
                {product.title}
              </OutlineHeading>
              <Badge variant={product.isActive ? "active" : "inactive"} dot>
                {product.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {/* Edit route is a placeholder: change it when the edit page exists */}
              <Link to={`/admin/products/edit/${product._id}`} className="btn">
                <EditIcon className="h-4 w-4" />
                Edit Product
              </Link>

              <button
                type="button"
                onClick={handleToggleActive}
                className="btn-outline"
              >
                {product.isActive ? (
                  <BanIcon className="h-4 w-4" />
                ) : (
                  <CheckCircleIcon className="h-4 w-4" />
                )}
                {product.isActive ? "Deactivate" : "Activate"}
              </button>

              <button
                type="button"
                onClick={handleDelete}
                aria-label="Delete product"
                title="Delete product"
                className="btn-icon-danger"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Gallery + Overview / Description */}
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Card tone="blue" title="Product Gallery">
              <div className="p-5">
                <div className="aspect-square overflow-hidden rounded-tile border-2 border-edge bg-tile">
                  {product.thumbnail ? (
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center font-heading text-display text-strong">
                      {String(product.title || "?")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
            </Card>

            <div className="min-w-0 space-y-6">
              <Card tone="lemon" title="Overview">
                <div className="grid gap-3 p-5 sm:grid-cols-2">
                  <InfoTile label="Price">
                    <span className="font-heading text-title-lg font-normal">
                      {formatRs(product.price)}
                    </span>
                  </InfoTile>
                  <InfoTile label="Category">
                    <span className="capitalize">
                      {product.category || "—"}
                    </span>
                  </InfoTile>
                  <InfoTile label="Product ID">
                    <span className="text-label-md break-all">
                      {product._id}
                    </span>
                  </InfoTile>
                  <InfoTile label="Status">
                    {product.isActive ? "Active" : "Inactive"}
                  </InfoTile>
                  <InfoTile label="Created Date">
                    {formatDate(product.createdAt)}
                  </InfoTile>
                  <InfoTile label="Last Updated">
                    {formatDate(product.updatedAt)}
                  </InfoTile>
                </div>
              </Card>

              <Card tone="mint" title="Description">
                <p className="px-5 py-4 text-body-lg break-words">
                  {product.description || "No description added yet."}
                </p>
              </Card>
            </div>
          </div>

          {/* Performance strip (sample numbers for now) */}
          <Card tone="strip" className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
              <div className="flex items-center gap-3 lg:w-64 lg:shrink-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border-2 border-edge bg-accent text-on-accent">
                  <TrendingUpIcon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-heading text-title-lg">Performance</h2>
                  <p className="text-label-md text-muted">
                    Rolling 30-day sales
                  </p>
                </div>
              </div>

              <div className="grid flex-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center justify-between gap-3 rounded-tile border-2 border-edge bg-tile px-4 py-3">
                  <span className="text-label-md text-muted">Units sold</span>
                  <span className="font-heading text-title-lg text-strong">
                    {SAMPLE_PERFORMANCE.unitsSold}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-tile border-2 border-edge bg-tile px-4 py-3">
                  <span className="text-label-md text-muted">Revenue</span>
                  <span className="font-heading text-title-lg text-strong">
                    {formatRs(SAMPLE_PERFORMANCE.revenue)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-tile border-2 border-edge bg-tile px-4 py-3">
                  <span className="text-label-md text-muted">Orders</span>
                  <span className="font-heading text-title-lg text-strong">
                    {SAMPLE_PERFORMANCE.orders}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </>
      )}
    </section>
  );
}

export default AdminProductDetails;
