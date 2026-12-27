import ProductForm from "./ProductForm";
import { updateProduct, getSingleProductById } from "../../../services/productService";
import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

const EditProduct = () => {
  const [productData, setProductData] = useState(null);
   const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const {id} = useParams();
  console.log(id)
  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setLoading(true);
      setError("");

      try {
        const res = await getSingleProductById(id);
        if (!isMounted) return;
        setProductData(res?.product ?? null);
      } catch (err) {
        if (!isMounted) return;
        setError(
          err?.response?.data?.message || err?.message || "Failed to load product."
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
  return (
    <>
    <h1>Edit Product:</h1>
    <ProductForm initialData={productData}/>
    </>
  )
}

export default EditProduct