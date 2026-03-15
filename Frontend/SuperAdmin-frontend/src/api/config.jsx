const BASE_URL = "http://localhost:8000";

export const API = {
  LOGIN: `${BASE_URL}/auth-SuperAdmin/api/login`,
  GET_CUSTOMER: (storeId) =>
    `${BASE_URL}/customer-SuperAdmin/api/cus/${storeId}`,
  GET_DASHBOARD: (storeId) =>
    `${BASE_URL}/auth-SuperAdmin/api/dashboard/${storeId}`,


  ///

  ///new///

  ///
  GET_OWNER: `${BASE_URL}/owner-SuperAdmin/api/AllOwner`,
  UPDATE_OWNER_STATUS: (id_own) =>
    `${BASE_URL}/owner-SuperAdmin/api/UpdateOwnerStatus/${id_own}`,
  GET_ALL_PACKAGES: `${BASE_URL}/package-SuperAdmin/api/packages`,
  GET_PACKAGE_BY_ID: (id) => `${BASE_URL}/package-SuperAdmin/api/getPackageById/${id}`,
  CREATE_PACKAGE: `${BASE_URL}/package-SuperAdmin/api/packages`,
  UPDATE_PACKAGE: (id) => `${BASE_URL}/package-SuperAdmin/api/packages/${id}`,
  DELETE_PACKAGE: (id) => `${BASE_URL}/package-SuperAdmin/api/packages/${id}`,
  TOGGLE_PACKAGE_ACTIVE: (id) => `${BASE_URL}/package-SuperAdmin/api/packages/${id}/active`,
  TOGGLE_PACKAGE_HIGHLIGHT: (id) => `${BASE_URL}/package-SuperAdmin/api/packages/${id}/highlight`,

};

export const ROUTES = {};

export const IMG_PRODUCT = (imgName) =>
  `${BASE_URL}/product-SuperAdmin/img/${imgName}`;

export const IMG_AVATAR = (imgName) =>
  `${BASE_URL}/employee-SuperAdmin/img/${imgName}`;
