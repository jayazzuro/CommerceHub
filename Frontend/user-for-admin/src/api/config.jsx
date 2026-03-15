const BASE_URL = "http://localhost:8000";

export const API = {
  REGISTER_USER: `${BASE_URL}/auth-SuperAdmin/api/user/registerUser`,
  LOGIN_USER: `${BASE_URL}/auth-SuperAdmin/api/user/loginUser`,
  PACKAGE_USER: `${BASE_URL}/package-SuperAdmin/api/packages`,
  REGISTER_PACKAGE: (packageId) =>
    `${BASE_URL}/package-SuperAdmin/api/user-packages/register/${packageId}`,
  PUBLIC_CONTRACT: (id) =>
    `${BASE_URL}/contract-SuperAdmin/api/public/verify/${id}`,
  CREATE_STORE: `${BASE_URL}/store-SuperAdmin/api/create`,
  CREATE_STORE_OWNER: `${BASE_URL}/owner-SuperAdmin/api/createOwner`,
  CREATE_PAYMENT: `${BASE_URL}/contract-SuperAdmin/api/payments/momo`,
  INVOICE: (orderId) =>
    `${BASE_URL}/contract-SuperAdmin/api/payments/invoice/${orderId}`,
  EXPLORER: (id) => `${BASE_URL}/contract-SuperAdmin/api/Explorer/${id}`,
  GET_USER_PACKAGES: `${BASE_URL}/package-SuperAdmin/api/getUserPackages`,
};
