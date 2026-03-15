require("dotenv").config();
const connection = require("../config/db");

// Doanh Thu Theo Ngày
exports.getDailyRevenue = async (req, res) => {
  const { storeId } = req.params;
  try {
    const result = await connection.query(
      `
    select DATE(created_at) AS order_date,
    sum(total_amount) AS daily_revenue
    FROM orders 
    WHERE store_id  = $1
    GROUP BY DATE(created_at)
    ORDER BY order_date
    `,
      [storeId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};
// Doanh Thu Theo Tuần
exports.getWeeklyRevenue = async (req, res) => {
  const { storeId } = req.params;
  try {
    const result = await connection.query(
      `
        SELECT DATE_TRUNC('week',created_at)::date AS week_start,
        sum(total_amount) AS weekly_revenue
        FROM orders 
        WHERE store_id  = $1
        GROUP BY DATE-TRUNC('week',created_at)
        ORDER BY week_start
      `,
      [storeId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};
// Doanh Thu Theo Tháng
exports.getMonthlyRevenue = async (req, res) => {
  const { storeId } = req.params;
  try {
    const result = await connection.query(
      `
          SELECT DATE_TRUNC('month',created_at)::date AS month_start,
          sum(total_amount) AS monthly_revenue
          FROM orders 
          WHERE store_id  = $1
          GROUP BY DATE-TRUNC('month',created_at)
          ORDER BY month_start
        `,
      [storeId]
    );
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: "Server error", detail: error.message });
  }
};
