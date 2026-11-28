
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export const getProducts = async () => {
  const response = await api.get("/products");
  return response.data;
};

export const previewBill = async (data) => {
  const response = await api.post("/bills/preview", data);
  return response.data;
};

export const confirmBill = async (data) => {
  const response = await api.post("/bills/confirm", data);
  return response.data;
};

export const getBillHistory = async () => {
  const response = await api.get("/bills");
  return response.data;
};

export const updateProductPrice = async (productId, pricePerKg) => {
  const response = await api.put(`/products/${productId}/price`, {
    pricePerKg,
  });

  return response.data;
};
