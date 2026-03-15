require("dotenv").config();
const connection = require("../config/db");
const axios = require("axios");

exports.getCustomersByStore = async (req, res) => {
  try {
    const { storeId } = req.params;
    const result = await connection.query(
      `SELECT c.* 
       FROM customers c
       INNER JOIN customer_store cs 
         ON c.id_cus = cs.customer_id
       WHERE cs.store_id = $1
       ORDER BY c.id_cus ASC`,
      [storeId]
    );
    return res.status(200).json({ customers: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getCustomerById = async (req, res) => {
  try {
    const { id_cus } = req.params;
    const result = await connection.query(
      `SELECT * FROM customers WHERE id_cus = $1`,
      [id_cus]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Khách hàng không tồn tại" });
    }
    return res.status(200).json({ customer: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
