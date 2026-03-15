import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { API } from "../../api/config";
import {
  UserPlusIcon,
  MagnifyingGlassIcon,
  EyeIcon,
} from "@heroicons/react/24/outline";

export default function Customer() {
  const [search, setSearch] = useState("");
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [orderCount, setOrderCount] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;

      axios
        .get(API.GET_CUSTOMER(storeId), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setCustomers(res.data.customers || []))
        .catch((err) => console.error(err));
    }
  }, []);

  const handleViewCustomer = async (id_cus) => {
    setSelectedCustomer(id_cus);
    const token = localStorage.getItem("token");
    try {
      const res = await axios.get(API.GET_ORDERS_COUNT(id_cus), {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrderCount(res.data.total_orders);
    } catch (err) {
      console.error("Error fetching order count:", err);
      setOrderCount(null);
    }
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Khách hàng
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 text-white font-medium shadow hover:opacity-90 transition">
          <UserPlusIcon className="h-5 w-5" />
          Thêm khách hàng
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 mb-6">
        <MagnifyingGlassIcon className="h-5 w-5 text-zinc-500" />
        <input
          type="text"
          placeholder="Tìm kiếm khách hàng..."
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow">
          <p className="text-sm text-zinc-500">Tổng khách hàng</p>
          <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {customers.length}
          </h3>
        </div>
        <div className="rounded-xl p-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow">
          <p className="text-sm text-zinc-500">Khách mới tuần này</p>
          <h3 className="text-xl font-semibold text-emerald-600">12</h3>
        </div>
      </div>

      {/* Layout: table + sidebar */}
      <div className="flex gap-6">
        {/* Customer list */}
        <div className="flex-1 rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow overflow-hidden">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  Tên
                </th>
                <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  Email
                </th>
                <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  Số điện thoại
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
              {filtered.map((c) => (
                <tr
                  key={c.id_cus}
                  className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition"
                >
                  <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                    {c.name}
                  </td>
                  <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                    {c.email}
                  </td>
                  <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                    {c.phone}
                  </td>
                  <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                    {new Date(c.created_at).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 flex gap-2">
                    <button
                      className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                      onClick={() => handleViewCustomer(c.id_cus)}
                    >
                      <EyeIcon className="h-4 w-4 text-zinc-500" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedCustomer && (
          <div className="w-64 p-4 rounded-xl bg-indigo-600 dark:bg-zinc-800 shadow">
            <h3 className="text-lg font-semibold text-white mb-2">
              Chi tiết khách hàng
            </h3>
            <p className="text-sm text-white">
              ID: <span className="font-medium">{selectedCustomer}</span>
            </p>
            <p className="text-base font-semibold text-white">
              Đã đặt {orderCount ?? "…"} đơn hàng
            </p>
            <button
              className="mt-4 px-3 py-2 rounded-lg bg-white text-indigo-600 text-sm font-medium hover:bg-zinc-100 transition"
              onClick={() => setSelectedCustomer(null)}
            >
              Đóng
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
