const BASE_URL = "http://localhost:8000";

export const API = {
  LOGIN: `${BASE_URL}/auth-SuperAdmin/api/login`,
  GET_CUSTOMER: (storeId) =>
    `${BASE_URL}/customer-SuperAdmin/api/cus/${storeId}`,
  GET_DASHBOARD: (storeId) =>
    `${BASE_URL}/auth-SuperAdmin/api/dashboard/${storeId}`,
  GET_PRODUCTS: (storeId) =>
    `${BASE_URL}/product-SuperAdmin/api/getPro/${storeId}`,
  INSERT_PRODUCTS: (storeId) =>
    `${BASE_URL}/product-SuperAdmin/api/insertPro/${storeId}`,
  DELETE_PRODUCT: (storeId, id_prod) =>
    `${BASE_URL}/product-SuperAdmin/api/deletePro/${storeId}/${id_prod}`,
  UPDATE_PRODUCT: (storeId, id_prod) =>
    `${BASE_URL}/product-SuperAdmin/api/updatePro/${storeId}/${id_prod}`,
  GET_CATEGORIES: (storeId) =>
    `${BASE_URL}/product-SuperAdmin/api/cate/getCate/${storeId}`,
  ADD_CATEGORY: (storeId) =>
    `${BASE_URL}/product-SuperAdmin/api/cate/addCate/${storeId}`,
  UPDATE_CATEGORY: (storeId, id_cat) =>
    `${BASE_URL}/product-SuperAdmin/api/cate/updateCate/${storeId}/${id_cat}`,
  DELETE_CATEGORY: (storeId, id_cat) =>
    `${BASE_URL}/product-SuperAdmin/api/cate/deleteCate/${storeId}/${id_cat}`,
  GET_EMPLOYEES: (storeId) =>
    `${BASE_URL}/employee-SuperAdmin/api/getEmp/${storeId}`,
  INSERT_EMPLOYEE: (storeId) =>
    `${BASE_URL}/employee-SuperAdmin/api/insertEmp/${storeId}`,
  UPDATE_EMPLOYEE: (storeId, id_employee) =>
    `${BASE_URL}/employee-SuperAdmin/api/updateEmp/${storeId}/${id_employee}`,
  DELETE_EMPLOYEE: (storeId, id_employee) =>
    `${BASE_URL}/employee-SuperAdmin/api/deleteEmp/${storeId}/${id_employee}`,
  GET_INVENTORY: (storeId) =>
    `${BASE_URL}/product-SuperAdmin/api/inv/invetory/${storeId}`,
  IMPORT_INVENTORY: (storeId, productId) =>
    `${BASE_URL}/product-SuperAdmin/api/inv/importInv/${storeId}/${productId}`,
  EXPORT_INVENTORY: (storeId, productId) =>
    `${BASE_URL}/product-SuperAdmin/api/inv/exportInv/${storeId}/${productId}`,
  GET_TRANSACTIONS: (storeId, productId) =>
    `${BASE_URL}/product-SuperAdmin/api/inv/invetoryByPro/${storeId}/${productId}`,
  GET_ORDERS: (storeId) =>
    `${BASE_URL}/order-SuperAdmin/api/getOderByStore/${storeId}`,
  GET_ORDERS_COUNT: (id_cus) =>
    `${BASE_URL}/order-SuperAdmin/api/getOrderCountByCustomer/${id_cus}`,
  GET_ORDER_ITEMS: (orderId) =>
    `${BASE_URL}/order-SuperAdmin/api/getOrderItems/${orderId}`,
  GET_REVENUE: (mode, storeId) =>
    `${BASE_URL}/order-SuperAdmin/api/revenue/${mode}/${storeId}`,
  FORECAST_REVENUE: (storeId) =>
    `${BASE_URL}/ai-SuperAdmin/forecast/${storeId}`,
  IMPORT_SUGGEST: (storeId) =>
    `${BASE_URL}/ai-SuperAdmin/import_suggest/${storeId}`,
};

export const IMG_PRODUCT = (imgName) =>
  `${BASE_URL}/product-SuperAdmin/img/${imgName}`;

export const IMG_AVATAR = (imgName) =>
  `${BASE_URL}/employee-SuperAdmin/img/${imgName}`;
