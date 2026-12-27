import api from "./api";

export const getAllProducts = async (page,limit) => {
  if(page && limit){
    const response = await api.get(`/products?page=${page}&limit=${limit}`);
  return response.data;
  }else if(page && !limit){
    const response = await api.get(`/products?page=${page}`);
  return response.data;
  }else if(!page && limit){
    const response = await api.get(`/products?limit=${limit}`);
  return response.data;
  }else{
    const response = await api.get("/products");
  return response.data;
  }
 
};

export const getAdminProducts = async (params = {}) => {
  const response = await api.get("/products", { params });
  return response.data;
};

export const getProductCategories = async () => {
  const response = await api.get("/products/categories");
  return response.data;
};

export const getProductBySlug = async (slug) => {
  const response = await api.get(`/products/${slug}`);
  return response.data;
};

export const getSingleProductById = async (id) => {
  const response = await api.get(`/products/view/${id}`);
  return response.data;
};

export const createProduct = async (productData) => {
  const response = await api.post("/products/create-product", productData);
  return response.data;
};

export const updateProduct = async (id, productData) => {
  const response = await api.put(`/products/${id}`, productData);
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await api.delete(`/products/${id}`);
  return response.data;
};
