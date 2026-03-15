import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { API } from "../../api/config";
import {
  ChartBarIcon,
  LightBulbIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function Analysis() {
  const [forecast, setForecast] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;

      const headers = { Authorization: `Bearer ${token}` };

      Promise.all([
        axios.get(API.FORECAST_REVENUE(storeId), { headers }),
        axios.get(API.IMPORT_SUGGEST(storeId), { headers }),
      ])
        .then(([forecastRes, suggestRes]) => {
          setForecast(forecastRes.data.forecast || []);
          setSuggestions(suggestRes.data.suggestions || []);
        })
        .catch((err) => console.error(err))
        .finally(() => setLoading(false));
    }
  }, []);

  const exportSuggestionsToExcel = () => {
    const data = suggestions.map((s) => ({
      Sản_phẩm: s.product_name,
      Đã_bán: s.total_sold,
      Lợi_nhuận: Math.round(s.profit),
      Gợi_ý_AI: s.ai_suggestion,
      Nhập_hiện_tại: s.total_import,
      Kế_hoạch_mới: s.new_import_plan,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "GoiYNhapHang");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const blob = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(blob, "GoiYNhapHang.xlsx");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-lg text-zinc-600 dark:text-zinc-300">
          Đang tải dữ liệu phân tích...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
          <ChartBarIcon className="h-6 w-6 text-indigo-600" />
          Phân tích cửa hàng
        </h1>
      </div>

      {/* Forecast Section */}
      <div className="rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow mb-8 p-4">
        <h2 className="text-xl font-semibold text-indigo-600 mb-4">
          📈 Dự báo doanh thu 30 ngày tới
        </h2>
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 px-4 text-zinc-900 dark:text-white">Ngày</th>
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Doanh thu dự báo
              </th>
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Khoảng thấp
              </th>
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Khoảng cao
              </th>
            </tr>
          </thead>
          <tbody>
            {forecast.map((f, idx) => (
              <tr
                key={idx}
                className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition"
              >
                <td className="py-3 px-4 text-zinc-900 dark:text-white">
                  {new Date(f.ds).toLocaleDateString("vi-VN")}
                </td>
                <td className="py-3 px-4 text-zinc-900 dark:text-white">
                  {Math.round(f.yhat).toLocaleString("vi-VN")}
                </td>
                <td className="py-3 px-4 text-zinc-900 dark:text-white">
                  {Math.round(f.yhat_lower).toLocaleString("vi-VN")}
                </td>
                <td className="py-3 px-4 text-zinc-900 dark:text-white">
                  {Math.round(f.yhat_upper).toLocaleString("vi-VN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Import Suggest Section */}
      <div className="rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-emerald-600 flex items-center gap-2">
            <LightBulbIcon className="h-6 w-6 text-emerald-600" />
            💡 Gợi ý nhập hàng
          </h2>
          <button
            onClick={exportSuggestionsToExcel}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium shadow bg-emerald-600 text-white hover:opacity-90 transition"
          >
            <ArrowDownTrayIcon className="h-5 w-5" />
            Xuất Excel
          </button>
        </div>
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Sản phẩm
              </th>
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Đã bán
              </th>
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Lợi nhuận
              </th>
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Gợi ý AI
              </th>
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Nhập hiện tại
              </th>
              <th className="py-3 px-4 text-zinc-900 dark:text-white">
                Kế hoạch mới
              </th>
            </tr>
          </thead>
          <tbody>
            {suggestions.map((s, idx) => (
              <tr
                key={idx}
                className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition"
              >
                <td className="py-3 px-4 text-zinc-900 dark:text-white">
                  {s.product_name}
                </td>
                <td className="py-3 px-4 text-zinc-900 dark:text-white">
                  {s.total_sold}
                </td>
                <td className="py-3 px-4 text-zinc-900 dark:text-white">
                  {Math.round(s.profit).toLocaleString("vi-VN")}
                </td>
                <td className="py-3 px-4 font-medium text-indigo-600">
                  {s.ai_suggestion}
                </td>
                <td className="py-3 px-4 text-zinc-900 dark:text-white">
                  {s.total_import}
                </td>
                <td className="py-3 px-4 font-semibold text-emerald-600">
                  {s.new_import_plan}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
