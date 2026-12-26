import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageTitle from "../../components/common/PageTitle";
import Pagination from "../../components/common/Pagination";
// import {
//   getAdminProducts,
//   getProductCategories,
// } from "../../services/productService";
import {
  getAdminProducts,
  getProductCategories,
} from "../../services/productService";
import {
  SearchIcon,
  ChevronDownIcon,
  EditIcon,
  EyeIcon,
} from "../../components/common/Icons";

/* ---------- Filter options ---------- */
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "title_asc", label: "Title: A to Z" },
  { value: "title_desc", label: "Title: Z to A" },
];
const DEFAULT_SORT = SORT_OPTIONS[0].value;

// "Show ... per page" options (the first one is the default)
const PRODUCTS_LIMIT = [
  { value: "10", label: "10" },
  { value: "25", label: "25" },
  { value: "50", label: "50" },
  { value: "100", label: "100" },
];
const DEFAULT_LIMIT = PRODUCTS_LIMIT[0].value;

// Text-like filters wait until the user stops typing; selects apply immediately
const DEBOUNCED_KEYS = ["title", "minPrice", "maxPrice"];

/* ---------- Helpers ---------- */
const validStatus = (value) =>
  STATUS_OPTIONS.some((o) => o.value === value) ? value : "";
const validSort = (value) =>
  SORT_OPTIONS.some((o) => o.value === value) ? value : DEFAULT_SORT;
const validLimit = (value) =>
  PRODUCTS_LIMIT.some((o) => o.value === value) ? value : DEFAULT_LIMIT;

const formatRs = (amount) =>
  `Rs ${Number(amount || 0).toLocaleString("en-PK")}`;

// URL -> filter inputs
function readFilters(params) {
  return {
    title: params.get("title") || "",
    category: params.get("category") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    status: validStatus(params.get("status")),
    sort: validSort(params.get("sort")),
  };
}

function SelectField({
  label,
  name,
  value,
  onChange,
  className = "",
  children,
}) {
  return (
    <label className={`relative ${className}`}>
      <span className="field-label">{label}</span>
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="field appearance-none bg-surface-muted pr-9 scheme-dark"
      >
        {children}
      </select>
      <span className="pointer-events-none absolute right-3 bottom-3 text-muted">
        <ChevronDownIcon />
      </span>
    </label>
  );
}

function ManageProducts() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  // Filter inputs (initialised from the URL)
  const [filters, setFilters] = useState(() => readFilters(searchParams));
  const [filterError, setFilterError] = useState("");

  // Pagination values live in the URL too (?page=2&limit=25)
  const limit = validLimit(searchParams.get("limit"));
  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);

  // Keep the inputs in sync when the URL changes (back/forward, shared links, Reset)
  useEffect(() => {
    setFilters(readFilters(searchParams));
  }, [searchParams]);

  // Categories for the dropdown: all distinct categories of existing products
  useEffect(() => {
    let isMount = true;

    async function fetchCategories() {
      try {
        const res = await getProductCategories();
        if (!isMount) return;
        setCategories(Array.isArray(res?.categories) ? res.categories : []);
      } catch {
        // dropdown simply shows "All categories" if this fails
      }
    }

    fetchCategories();
    return () => {
      isMount = false;
    };
  }, []);

  // Fetch whenever anything in the URL changes
  useEffect(() => {
    let isMount = true;
    // { title, category, minPrice, maxPrice, status, sort, page, limit }
    const params = {
      ...Object.fromEntries(searchParams),
      page: String(page),
      limit,
    };

    async function fetchAllProducts() {
      setLoading(true);
      setError("");

      try {
        const res = await getAdminProducts(params);

        if (!isMount) return;

        setProducts(res?.allProducts ?? []);
        setTotalPages(Number(res?.totalPages) || 1);
      } catch (err) {
        if (!isMount) return;
        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to get all products",
        );
      } finally {
        if (isMount) {
          setLoading(false);
        }
      }
    }

    fetchAllProducts();

    return () => {
      isMount = false;
    };
  }, [searchParams]);

  /* The one function that writes to the URL.
     - merges the changes into the current params
     - empty values are removed (clean URL)
     - any change other than `page` sends the user back to page 1 */
  function updateParams(changes) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);

      Object.entries(changes).forEach(([key, value]) => {
        if (value) next.set(key, value);
        else next.delete(key);
      });

      if (!("page" in changes)) next.delete("page");

      return next;
    });
  }

  // Selects: apply immediately
  function handleSelectChange(key) {
    return (e) => {
      const value = e.target.value;
      setFilters((prev) => ({ ...prev, [key]: value }));
      updateParams({
        [key]: key === "sort" && value === DEFAULT_SORT ? "" : value,
      });
    };
  }

  // Text / number inputs: update the input now, apply to the URL after a short pause
  function handleTextChange(key) {
    return (e) => setFilters((prev) => ({ ...prev, [key]: e.target.value }));
  }

  function applyTextFilters() {
    const changes = {};
    DEBOUNCED_KEYS.forEach((key) => {
      const value = filters[key].trim();
      if (value !== (searchParams.get(key) || "")) changes[key] = value;
    });
    if (Object.keys(changes).length === 0) return;

    const min = filters.minPrice.trim();
    const max = filters.maxPrice.trim();
    if (min !== "" && max !== "" && Number(min) > Number(max)) {
      setFilterError("Min price must be less than or equal to Max price.");
      return;
    }

    setFilterError("");
    updateParams(changes);
  }

  useEffect(() => {
    const timer = setTimeout(applyTextFilters, 400);
    return () => clearTimeout(timer);
  }, [filters.title, filters.minPrice, filters.maxPrice, searchParams]);

  // Enter applies immediately
  function handleEnter(e) {
    if (e.key !== "Enter") return;
    e.preventDefault();
    applyTextFilters();
  }

  function handleLimitChange(value) {
    updateParams({ limit: value === DEFAULT_LIMIT ? "" : value });
  }

  function goToPage(n) {
    if (n < 1 || n > totalPages || n === page) return;
    updateParams({ page: n > 1 ? String(n) : "" });
  }

  // Keep the currently selected category visible even before the list has loaded
  const categoryOptions =
    !filters.category || categories.includes(filters.category)
      ? categories
      : [filters.category, ...categories];

  return (
    <section className="space-y-6">
      <PageTitle
        title="Manage Products"
        subtitle="Create, edit, and remove products."
      />
      <div>
        <button type="button" className="btn-outline">
          <Link
          className="h-full w-full"
            to={"/admin/products/create-product"}
            aria-label="add new product"
            title="Add new product"
          >Add new Product</Link>
        </button>
      </div>
      <div className="card overflow-hidden">
        {/* Toolbar: stays mounted while data loads */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-wrap items-end justify-between gap-3 border-b border-line p-4"
        >
          <label className="relative w-full sm:max-w-xs">
            <span className="sr-only">Search products by title</span>
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
              <SearchIcon />
            </span>
            <input
              type="text"
              name="title"
              value={filters.title}
              onChange={handleTextChange("title")}
              onKeyDown={handleEnter}
              placeholder="Search by title..."
              className="search-field bg-surface-muted"
            />
          </label>

          {/* Category, Min price, Max price, Status, Sort By, Reset: one row */}
          <div className="flex flex-wrap items-end gap-3">
            <SelectField
              label="Category"
              name="category"
              value={filters.category}
              onChange={handleSelectChange("category")}
              className="w-44"
            >
              <option value="">All categories</option>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </SelectField>

            <label className="w-28">
              <span className="field-label">Min price</span>
              <input
                type="number"
                name="minPrice"
                min="0"
                inputMode="numeric"
                value={filters.minPrice}
                onChange={handleTextChange("minPrice")}
                onKeyDown={handleEnter}
                placeholder="Rs 0"
                className="field bg-surface-muted"
              />
            </label>

            <label className="w-28">
              <span className="field-label">Max price</span>
              <input
                type="number"
                name="maxPrice"
                min="0"
                inputMode="numeric"
                value={filters.maxPrice}
                onChange={handleTextChange("maxPrice")}
                onKeyDown={handleEnter}
                placeholder="Rs 0"
                className="field bg-surface-muted"
              />
            </label>

            <SelectField
              label="Status"
              name="status"
              value={filters.status}
              onChange={handleSelectChange("status")}
              className="w-36"
            >
              <option value="">All statuses</option>
              {STATUS_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>

            <SelectField
              label="Sort By"
              name="sort"
              value={filters.sort}
              onChange={handleSelectChange("sort")}
              className="w-48"
            >
              {SORT_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </SelectField>

            <div className="pb-1">
              <button
                type="button"
                onClick={() => {
                  setFilterError("");
                  setSearchParams({});
                }}
                className="btn-outline"
              >
                Reset
              </button>
            </div>
          </div>

          {filterError && (
            <p
              role="alert"
              className="w-full rounded-control bg-status-danger-bg px-3 py-2 text-sm font-medium text-status-danger"
            >
              {filterError}
            </p>
          )}
        </form>

        {loading && <p className="p-5 text-muted">Loading products...</p>}

        {!loading && error && (
          <p className="m-4 rounded-control bg-status-danger-bg p-4 font-medium text-status-danger">
            {error}
          </p>
        )}

        {/* Table (scrolls sideways on small screens) */}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead className="bg-surface-muted">
                <tr>
                  <th className="table-th w-12">#</th>
                  <th className="table-th">Thumbnail</th>
                  <th className="table-th">Title</th>
                  <th className="table-th">Description</th>
                  <th className="table-th">Category</th>
                  <th className="table-th">Price</th>
                  <th className="table-th">Status</th>
                  <th className="table-th text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-line">
                {products.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-4 py-10 text-center text-sm text-muted"
                    >
                      No products found.
                    </td>
                  </tr>
                )}

                {products.map((product, index) => (
                  <tr
                    key={product._id}
                    className="transition-colors hover:bg-hover"
                  >
                    {/* numbering continues across pages */}
                    <td className="table-td text-muted">
                      {(page - 1) * Number(limit) + index + 1}
                    </td>

                    <td className="table-td">
                      {product.thumbnail ? (
                        <img
                          className="h-10 w-10 rounded-control bg-surface-muted object-cover"
                          src={product.thumbnail}
                          alt=""
                        />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-control bg-surface-muted text-sm font-bold text-strong">
                          {String(product.title || "?")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                      )}
                    </td>

                    <td className="table-td font-semibold text-strong">
                      {product.title}
                    </td>

                    <td className="table-td max-w-xs">
                      <p className="line-clamp-2">{product.description}</p>
                    </td>

                    <td className="table-td">{product.category}</td>

                    <td className="table-td font-medium whitespace-nowrap text-strong">
                      {formatRs(product.price)}
                    </td>

                    <td className="table-td">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                          product.isActive
                            ? "bg-status-success-bg text-status-success"
                            : "bg-status-neutral-bg text-status-neutral"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="table-td">
                      <div className="flex items-center justify-end gap-2">
                        {/* Edit route is a placeholder: change it when the edit page exists */}
                        <Link
                          to={`/admin/products/${product._id}/edit`}
                          aria-label="Edit product"
                          title="Edit"
                          className="icon-box-accent"
                        >
                          <EditIcon />
                        </Link>
                        <Link
                          to={`/admin/products/${product.slug}`}
                          aria-label="View details"
                          title="View details"
                          className="icon-box"
                        >
                          <EyeIcon />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          limit={limit}
          limitOptions={PRODUCTS_LIMIT}
          onPageChange={goToPage}
          onLimitChange={handleLimitChange}
        />
      </div>
    </section>
  );
}

export default ManageProducts;
