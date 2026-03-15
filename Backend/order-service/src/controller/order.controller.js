require("dotenv").config();
const connection = require("../config/db");
const axios = require("axios");

// Giả Lập Tạo Đơn Hàng
exports.createMultiStoreOrder = async (req, res) => {
  const { id_cus, orders } = req.body;
  const client = await connection.connect();

  try {
    await client.query("BEGIN");

    const customerRes = await axios.get(
      `${process.env.CUSTOMER_SERVICE_URL}/${id_cus}`,
      { headers: { Authorization: req.headers["authorization"] } }
    );
    if (!customerRes.data || !customerRes.data.customer) {
      throw new Error("Khách hàng không tồn tại");
    }

    const createdOrders = [];

    for (const order of orders) {
      const { store_id, items } = order;

      for (const item of items) {
        try {
          const prodRes = await axios.get(
            `${process.env.PRODUCT_CHECK_SERVICE_URL}/${store_id}/${item.product_id}`,
            { headers: { Authorization: req.headers["authorization"] } }
          );
          if (!prodRes.data || !prodRes.data.product) {
            throw new Error(
              `Sản phẩm ${item.product_id} không thuộc cửa hàng ${store_id}`
            );
          }
        } catch (err) {
          throw new Error(
            `Không tìm thấy sản phẩm ${item.product_id} tại cửa hàng ${store_id}`
          );
        }
      }

      const total_amount = items.reduce(
        (sum, i) => sum + i.quantity * i.sale_price,
        0
      );

      const orderResult = await client.query(
        `INSERT INTO orders (store_id, id_cus, total_amount) 
         VALUES ($1, $2, $3) RETURNING id_order`,
        [store_id, id_cus, total_amount]
      );
      const orderId = orderResult.rows[0].id_order;

      for (const item of items) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, sale_price) 
           VALUES ($1, $2, $3, $4)`,
          [orderId, item.product_id, item.quantity, item.sale_price]
        );

        await axios.put(
          `${process.env.PRODUCT_SERVICE_URL}/${store_id}/${item.product_id}`,
          { quantity: item.quantity, purchase_price: item.sale_price },
          { headers: { Authorization: req.headers["authorization"] } }
        );
      }

      createdOrders.push({ orderId, store_id, total_amount, items });
    }

    await client.query("COMMIT");
    res.status(200).json({
      message: "Tạo nhiều đơn hàng thành công",
      orders: createdOrders,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(500).json({ message: "Server error", detail: error.message });
  } finally {
    client.release();
  }
};

// Lấy danh sách order
exports.getOrdersByStore = async (req, res) => {
  try {
    const { storeId } = req.params;
    const result = await connection.query(
      `SELECT * FROM orders WHERE store_id = $1 ORDER BY created_at DESC`,
      [storeId]
    );
    res.status(200).json({ orders: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};

// Lấy chi tiết đơn hàng
exports.getOrderItems = async (req, res) => {
  try {
    const { orderId } = req.params;
    const result = await connection.query(
      `SELECT * FROM order_items WHERE order_id = $1`,
      [orderId]
    );

    const items = [];

    for (const item of result.rows) {
      try {
        const prodRes = await axios.get(
          `${process.env.PRODUCT_BY_ID_SERVICE_URL}/${item.product_id}`,
          { headers: { Authorization: req.headers["authorization"] } }
        );

        items.push({
          ...item,
          name: prodRes.data.product.name,
          price: prodRes.data.product.price,
          image: prodRes.data.product.image,
        });
      } catch (err) {
        items.push({
          ...item,
          name: "Không tìm thấy sản phẩm",
        });
      }
    }
    res.status(200).json({ items });
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};

// Lấy Tổng Số Lượng Đơn Hàng Khách đã đặt
exports.getOrderCountByCustomer = async (req, res) => {
  const { id_cus } = req.params;
  try {
    const result = await connection.query(
      `SELECT COUNT(*) AS total_orders 
       FROM orders 
       WHERE id_cus = $1`,
      [id_cus]
    );
    res
      .status(200)
      .json({ total_orders: parseInt(result.rows[0].total_orders) });
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};
