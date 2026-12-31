import ProductForm from "./ProductForm";
import {
  updateProduct,
  getSingleProductById,
} from "../../../services/productService";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Breadcrumbs from "../../common/Breadcrumbs";

const EditProduct = () => {
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { id } = useParams();

  async function updateProductData(updatedDetails, rawData) {
    try {
      const response = await updateProduct(id, updatedDetails);

      if (response?.message === "Product updated successfully" || response?.product || response?.data) {
        const updatedProduct = response?.product ?? response?.data ?? null;

        setProductData((prev) => ({
          ...prev,
          ...(updatedProduct && typeof updatedProduct === "object" ? updatedProduct : {}),
          title: updatedProduct?.title ?? rawData?.title ?? prev?.title,
          slug: updatedProduct?.slug ?? rawData?.slug ?? prev?.slug,
          price: updatedProduct?.price ?? rawData?.price ?? prev?.price,
          category: updatedProduct?.category ?? rawData?.category ?? prev?.category,
          description:
            updatedProduct?.description ?? rawData?.description ?? prev?.description,
          status: updatedProduct?.status ?? rawData?.status ?? prev?.status,
          thumbnail:
            updatedProduct?.thumbnail ??
            updatedProduct?.thumbnailUrl ??
            prev?.thumbnail,
        }));
      }

      return response;
    } catch (err) {
      console.log("Product error: ", err);
      throw err;
    }
  }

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

  return (
    <>
      <Breadcrumbs
        prevPage="/admin/products"
        currentPage={productData?.title}
        backPageLabel="Back to all products"
      />
      <h1>Edit Product:</h1>
      {error && <p className="mt-2 text-body-md text-danger">{error}</p>}
      {loading && !productData ? (
        <p className="mt-4 text-body-md text-muted">Loading product...</p>
      ) : (
        <ProductForm
          initialData={productData}
          editMode={true}
          onSubmitForm={updateProductData}
        />
      )}
    </>
  );
};

export default EditProduct;