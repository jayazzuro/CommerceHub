require("dotenv").config();
const connection = require("../config/db");

exports.getInventory = async (req, res) => {
  const { store_id } = req.params;
  try {
    const result = await connection.query(
      `
        SELECT 
          i.id_inv,
          i.product_id,
          i.store_id,
          i.stock,
          i.reserved,
          i.updated_at,
          p.name AS product_name,
          p.price AS selling_price,
          COALESCE(s.total_import_quantity, 0) AS total_import_quantity,
          COALESCE(s.total_import_value, 0) AS total_import_value,
          CASE 
            WHEN COALESCE(s.total_import_quantity, 0) > 0 
            THEN ROUND(s.total_import_value / s.total_import_quantity, 2)
            ELSE 0
          END AS average_cost,
          CASE 
            WHEN COALESCE(s.total_import_quantity, 0) > 0 
            THEN ROUND(i.stock * (s.total_import_value / s.total_import_quantity), 0)
            ELSE 0
          END AS total_value
        FROM inventory i
        JOIN products p ON i.product_id = p.id_prod
        LEFT JOIN inventory_import_summary s 
          ON i.product_id = s.product_id AND i.store_id = s.store_id
        WHERE i.store_id = $1
      `,
      [store_id]
    );

    res.status(200).json({ inventory: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};

exports.getInventoryByProduct = async (req, res) => {
  const { product_id, store_id } = req.params;
  try {
    const result = await connection.query(
      `SELECT id_tx, type, quantity, purchase_price, created_at FROM inventory_transactions WHERE product_id = $1 AND store_id = $2 ORDER BY created_at DESC`,
      [product_id, store_id]
    );

    res.status(200).json({ transactions: result.rows });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Nhập hàng
exports.importStock = async (req, res) => {
  const { product_id, store_id } = req.params;
  const { quantity, purchase_price } = req.body;

  try {
    const tx = await connection.query(
      `INSERT INTO inventory_transactions 
          (product_id, store_id, quantity, purchase_price, type) 
       VALUES ($1, $2, $3, $4, 'import') 
       RETURNING *`,
      [product_id, store_id, quantity, purchase_price]
    );

    const inv = await connection.query(
      `UPDATE inventory 
         SET stock = stock + $1, updated_at = CURRENT_TIMESTAMP 
       WHERE product_id = $2 AND store_id = $3 
       RETURNING *`,
      [quantity, product_id, store_id]
    );

    const totalValue = Number(quantity) * Number(purchase_price);

    await connection.query(
      `INSERT INTO inventory_import_summary (product_id, store_id, total_import_quantity, total_import_value)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (product_id, store_id)
       DO UPDATE SET 
         total_import_quantity = inventory_import_summary.total_import_quantity + EXCLUDED.total_import_quantity,
         total_import_value = inventory_import_summary.total_import_value + EXCLUDED.total_import_value`,
      [product_id, store_id, quantity, totalValue]
    );

    res.status(200).json({
      message: "Nhập hàng thành công",
      inventory: inv.rows[0],
      transaction: tx.rows[0],
      purchase_price: Number(purchase_price),
      total_price: totalValue,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};

// Xuất hàng
exports.exportStock = async (req, res) => {
  const { product_id, store_id } = req.params;
  const { quantity } = req.body;

  try {
    const check = await connection.query(
      `SELECT stock FROM inventory WHERE product_id = $1 AND store_id = $2`,
      [product_id, store_id]
    );

    if (check.rows.length === 0 || check.rows[0].stock < quantity) {
      return res.status(400).json({ message: "Không đủ tồn kho" });
    }

    const lastImport = await connection.query(
      `SELECT purchase_price 
       FROM inventory_transactions 
       WHERE product_id = $1 AND store_id = $2 AND type = 'import'
       ORDER BY created_at DESC LIMIT 1`,
      [product_id, store_id]
    );

    const importPrice = lastImport.rows.length
      ? Number(lastImport.rows[0].purchase_price)
      : 0;

    const tx = await connection.query(
      `INSERT INTO inventory_transactions 
          (product_id, store_id, quantity, purchase_price, type) 
         VALUES ($1, $2, $3, $4, 'export') 
         RETURNING *`,
      [product_id, store_id, quantity, importPrice]
    );

    const inv = await connection.query(
      `UPDATE inventory 
         SET stock = stock - $1, updated_at = CURRENT_TIMESTAMP 
         WHERE product_id = $2 AND store_id = $3 
         RETURNING *`,
      [quantity, product_id, store_id]
    );

    const totalCost = quantity * importPrice;

    res.status(200).json({
      message: "Xuất hàng thành công",
      inventory: inv.rows[0],
      transaction: tx.rows[0],
      cost_price: importPrice,
      total_cost: totalCost,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};
