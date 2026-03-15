import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { API } from "../../api/config";
import { ChartBarIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function Revenue() {
  const [mode, setMode] = useState("daily");
  const [revenues, setRevenues] = useState([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;

      axios
        .get(API.GET_REVENUE(mode, storeId), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setRevenues(res.data))
        .catch((err) => console.error(err));
    }
  }, [mode]);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };

  const filtered = revenues.filter((r) =>
    formatDate(r.order_date || r.week_start || r.month_start)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalRevenue = revenues.reduce(
    (sum, r) =>
      sum +
      Number(r.daily_revenue || r.weekly_revenue || r.monthly_revenue || 0),
    0
  );

  const exportToExcel = () => {
    const data = filtered.map((r) => ({
      Thời_gian: formatDate(r.order_date || r.week_start || r.month_start),
      Doanh_thu: Math.round(
        r.daily_revenue || r.weekly_revenue || r.monthly_revenue || 0
      ),
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "DoanhThu");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(blob, `DoanhThu_${mode}.xlsx`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <ChartBarIcon className="h-6 w-6 text-indigo-600" />
          Doanh thu
        </h1>
        <div className="flex gap-2">
          {["daily", "weekly", "monthly"].map((type) => (
            <button
              key={type}
              onClick={() => setMode(type)}
              className={`px-4 py-2 rounded-lg font-medium shadow transition ${
                mode === type
                  ? "bg-indigo-600 text-white"
                  : "bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              }`}
            >
              {type === "daily" ? "Ngày" : type === "weekly" ? "Tuần" : "Tháng"}
            </button>
          ))}
          {/* Nút xuất Excel */}
          <button
            onClick={exportToExcel}
            className="px-4 py-2 rounded-lg font-medium shadow bg-emerald-600 text-white hover:opacity-90 transition"
          >
            Xuất Excel
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 mb-6">
        <MagnifyingGlassIcon className="h-5 w-5 text-zinc-500" />
        <input
          type="text"
          placeholder="Tìm kiếm theo thời gian..."
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow">
          <p className="text-sm text-zinc-500">Tổng doanh thu</p>
          <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
            {Math.round(totalRevenue).toLocaleString("vi-VN")}
          </h3>
        </div>
        <div className="rounded-xl p-4 bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow">
          <p className="text-sm text-zinc-500">Số kỳ thống kê</p>
          <h3 className="text-xl font-semibold text-emerald-600">
            {revenues.length}
          </h3>
        </div>
      </div>

      {/* Revenue list */}
      <div className="rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow overflow-hidden">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                Thời gian
              </th>
              <th className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                Doanh thu
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, idx) => (
              <tr
                key={idx}
                className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition"
              >
                <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  {formatDate(r.order_date || r.week_start || r.month_start)}
                </td>
                <td className="py-3 px-4 text-zinc-900 dark:text-zinc-100">
                  {Math.round(
                    r.daily_revenue ||
                      r.weekly_revenue ||
                      r.monthly_revenue ||
                      0
                  ).toLocaleString("vi-VN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
