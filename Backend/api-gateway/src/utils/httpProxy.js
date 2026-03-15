const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = (target) => {
  return createProxyMiddleware({
    target,
    changeOrigin: true,
    pathRewrite: {
      "^/auth-SuperAdmin": "",
      "^/owner-SuperAdmin": "",
      "^/store-SuperAdmin": "",
      "^/customer-SuperAdmin": "",
      "^/product-SuperAdmin": "",
      "^/employee-SuperAdmin": "",
      "^/order-SuperAdmin": "",
      "^/ai-SuperAdmin": "",
      "^/contract-SuperAdmin": "",
      "^/package-SuperAdmin": "",
    },
    onProxyReq: (proxyReq, req) => {
      if (req.body) {
        const bodyData = JSON.stringify(req.body);
        proxyReq.setHeader("Content-Type", "application/json");
        proxyReq.setHeader("Content-Length", Buffer.byteLength(bodyData));
        proxyReq.write(bodyData);
      }
    },
  });
};
