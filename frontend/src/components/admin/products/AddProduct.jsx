import ProductForm from "./ProductForm";
import { createProduct } from "../../../services/productService";

const AddProduct = () => {
  const handleCreateProduct = async (formData) => {
    try {
      console.log("Submitted form data:");
      for (const [key, value] of formData.entries()) {
        console.log(key, value);
      }
      const res = await createProduct(formData);

      console.log("Product created successfully:", res);
    } catch (err) {
      console.log("Backend error response:", err.response?.data);
      console.log("HTTP status:", err.response?.status);
      console.error(err);
    }
  };

  return (
    <div>
      <h1>Add New Product</h1>

      <ProductForm onSubmitForm={handleCreateProduct} />
    </div>
  );
};

export default AddProduct;
