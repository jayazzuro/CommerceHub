import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { API } from "../../api/config";
import { MagnifyingGlassIcon, EyeIcon } from "@heroicons/react/24/outline";

export default function Orders() {
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [orderItems, setOrderItems] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;

      axios
        .get(API.GET_ORDERS(storeId), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setOrders(res.data.orders || []);
        })
        .catch((err) => console.error("API error:", err));
    }
  }, []);

  const handleViewOrder = async (orderId) => {
    setSelectedOrderId(orderId);
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(API.GET_ORDER_ITEMS(orderId), {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrderItems(res.data.items || []);
    } catch (err) {
      console.error("Error fetching order items:", err);
      setOrderItems([]);
    }
  };

  const filtered = orders.filter(
    (o) =>
      o.id_order.toString().includes(search) ||
      o.id_cus.toString().includes(search)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Đơn hàng
        </h1>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 mb-6">
        <MagnifyingGlassIcon className="h-5 w-5 text-zinc-500" />
        <input
          type="text"
          placeholder="Tìm kiếm đơn hàng..."
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow">
          <p className="text-sm text-zinc-500">Tổng đơn hàng</p>
          <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {orders.length}
          </h3>
        </div>
        <div className="rounded-xl p-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow">
          <p className="text-sm text-zinc-500">Đơn mới tuần này</p>
          <h3 className="text-xl font-semibold text-emerald-600">8</h3>
        </div>
      </div>

      {/* Layout: table + sidebar */}
      <div className="flex gap-6">
        {/* Orders list */}
        <div className="flex-1 rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow overflow-hidden">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  Mã đơn
                </th>
                <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  Khách hàng
                </th>
                <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  Tổng tiền
                </th>
                <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  Ngày tạo
                </th>
                <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  Thao tác
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr
                  key={o.id_order}
                  className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition"
                >
                  <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                    {o.id_order}
                  </td>
                  <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                    {o.id_cus}
                  </td>
                  <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                    {Number(o.total_amount).toLocaleString()} đ
                  </td>
                  <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                    {new Date(o.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 flex gap-2">
                    <button
                      className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                      onClick={() => handleViewOrder(o.id_order)}
                    >
                      <EyeIcon className="h-4 w-4 text-zinc-500" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sidebar detail */}
        {selectedOrderId && (
          <div className="w-80 p-4 rounded-xl bg-white dark:bg-zinc-900 shadow">
            <h3 className="text-lg font-semibold mb-2 text-zinc-900 dark:text-white">
              Chi tiết đơn hàng #{selectedOrderId}
            </h3>
            {orderItems.length === 0 ? (
              <p className="text-sm text-zinc-500">Không có sản phẩm nào.</p>
            ) : (
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
                    <th className="py-2 px-4 text-zinc-900 dark:text-zinc-100">
                      Sản phẩm
                    </th>
                    <th className="py-2 px-4 text-zinc-900 dark:text-zinc-100">
                      Số lượng
                    </th>
                    <th className="py-2 px-4 text-zinc-900 dark:text-zinc-100">
                      Giá bán
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orderItems.map((item, index) => (
                    <tr
                      key={index}
                      className="border-b border-zinc-100 dark:border-zinc-800"
                    >
                      <td className="py-2 px-4 text-zinc-900 dark:text-zinc-100">
                        {item.name}
                      </td>
                      <td className="py-2 px-4 text-zinc-900 dark:text-zinc-100">
                        {item.quantity}
                      </td>
                      <td className="py-2 px-4 text-zinc-900 dark:text-zinc-100">
                        {Number(item.sale_price).toLocaleString()} đ
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <button
              className="mt-4 px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm"
              onClick={() => setSelectedOrderId(null)}
            >
              Đóng
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
