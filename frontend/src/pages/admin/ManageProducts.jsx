import { useEffect, useState } from "react";
import PageTitle from "../../components/common/PageTitle";
import { getAllProducts } from "../../services/productService";
import Loader from "../../components/common/Loader";
import { useSearchParams } from "react-router-dom";
function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
   let page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);
    const orderLimit = searchParams.get("limit");

  useEffect(() => {
    let isMount = true;
    async function fetchAllProducts() {
      setLoading(true);
      setError("");
      try {
        const res = await getAllProducts(page , orderLimit);
        console.log(res)
        setProducts(res.allProducts);
      } catch (err) {
        if (!isMount) return;
        setError(err?.message || "Failed to get all products");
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
  }, []);
  return (
    <section>
      <PageTitle
        title="Manage Products"
        subtitle="Create, edit, and remove products."
      />

      {products == [] ? (
        <Loader />
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Thumbnail</th>
              <th>Title</th>
              <th>Description</th>
              <th>Category</th>
              <th>Price</th>
              <th>Created</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => {
              const date = new Date(product.createdAt);
              const formatted = new Intl.DateTimeFormat("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              }).format(date);
              if(index == 0){
                index = 1;
              }
              return (
                <tr key={product._id}>
                  <td>{index}</td>
                  <td>
                    <img
                      className="w-10 h-10 object-cover"
                      src={`${product.thumbnail}`}
                      alt=""
                    />
                  </td>
                  <td>{product.title}</td>
                  <td>{product.description}</td>
                  <td>{product.category}</td>
                  <td>Rs.{product.price}</td>
                  <td>{formatted}</td>
                  <td>{product.isActive ? "Active" : "Inactive"}</td>
                  <td><button>Edit</button><button>View Details</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default ManageProducts;
