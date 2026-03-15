import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { API } from "../../api/config";
import {
  MagnifyingGlassIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  ArrowUpTrayIcon,
} from "@heroicons/react/24/outline";

export default function Inventory() {
  const [search, setSearch] = useState("");
  const [inventory, setInventory] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [modal, setModal] = useState({
    open: false,
    type: "",
    storeId: null,
    productId: null,
  });
  const [form, setForm] = useState({ quantity: "", purchase_price: "" });

  const fetchInventory = async (storeId, token) => {
    try {
      const res = await axios.get(API.GET_INVENTORY(storeId), {
        headers: { Authorization: `Bearer ${token}` },
      });
      setInventory(res.data.inventory);
    } catch (err) {
      console.error("Fetch inventory error:", err);
    }
  };

  const fetchTransactions = async (storeId, productId, token) => {
    try {
      const res = await axios.get(API.GET_TRANSACTIONS(storeId, productId), {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(res.data.transactions);
    } catch (err) {
      console.error("Fetch transactions error:", err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;
      fetchInventory(storeId, token);
    }
  }, []);

  const handleSubmit = async () => {
    const token = localStorage.getItem("token");
    const { storeId, productId, type } = modal;
    try {
      if (type === "import") {
        const payload = {
          quantity: Number(form.quantity),
          purchase_price: Number(form.purchase_price),
        };
        await axios.put(API.IMPORT_INVENTORY(storeId, productId), payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("Nhập kho thành công");
      } else if (type === "export") {
        const payload = { quantity: Number(form.quantity) };
        await axios.put(API.EXPORT_INVENTORY(storeId, productId), payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("Xuất kho thành công");
      }
      await fetchInventory(storeId, token);
      setModal({ open: false, type: "", storeId: null, productId: null });
      setForm({ quantity: "", purchase_price: "" });
    } catch (err) {
      console.error("Inventory error:", err.response?.data || err.message);
      alert("Lỗi thao tác kho");
    }
  };

  const filtered = inventory.filter(
    (i) =>
      i.product_name?.toLowerCase().includes(search.toLowerCase()) ||
      i.product_id.toString().includes(search)
  );

  return (
    <div className="min-h-screen p-6 bg-zinc-900 text-white">
      <h1 className="text-2xl font-bold mb-6">Quản lý kho</h1>

      {/* Search */}
      <div className="flex items-center gap-2 mb-6">
        <MagnifyingGlassIcon className="h-5 w-5 text-zinc-400" />
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm..."
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-800 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl p-4 bg-zinc-800 shadow">
          <p className="text-sm text-zinc-400">Tổng sản phẩm trong kho</p>
          <h3 className="text-xl font-semibold">{inventory.length}</h3>
        </div>
        <div className="rounded-xl p-4 bg-zinc-800 shadow">
          <p className="text-sm text-zinc-400">Tổng số lượng tồn</p>
          <h3 className="text-xl font-semibold text-emerald-400">
            {inventory.reduce((sum, i) => sum + i.stock, 0)}
          </h3>
        </div>
      </div>

      {/* Inventory table */}
      <div className="rounded-xl bg-zinc-800 shadow overflow-hidden">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left border-b border-zinc-700">
              {[
                "Tên sản phẩm",
                "Mã sản phẩm",
                "Tồn kho",
                "Đã giữ",
                "Giá vốn bình quân",
                "Tổng giá trị tồn kho",
                "Cập nhật",
                "Thao tác",
              ].map((title) => (
                <th key={title} className="py-3 px-4">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((i) => (
              <tr key={i.id_inv} className="border-b border-zinc-700">
                <td className="py-3 px-4">{i.product_name}</td>
                <td className="py-3 px-4">{i.product_id}</td>
                <td className="py-3 px-4">{i.stock}</td>
                <td className="py-3 px-4">{i.reserved}</td>
                <td className="py-3 px-4">
                  {i.average_cost ? `${i.average_cost} đ` : "—"}
                </td>
                <td className="py-3 px-4 text-emerald-400 font-semibold">
                  {i.total_value ? `${i.total_value} đ` : "—"}
                </td>
                <td className="py-3 px-4">
                  {new Date(i.updated_at).toLocaleDateString()}
                </td>
                <td className="py-3 px-4 flex gap-2">
                  <button
                    onClick={() =>
                      setModal({
                        open: true,
                        type: "import",
                        storeId: i.store_id,
                        productId: i.product_id,
                      })
                    }
                    className="p-2 rounded-lg hover:bg-green-700"
                  >
                    <ArrowDownTrayIcon className="h-4 w-4 text-green-400" />
                  </button>
                  <button
                    onClick={() =>
                      setModal({
                        open: true,
                        type: "export",
                        storeId: i.store_id,
                        productId: i.product_id,
                      })
                    }
                    className="p-2 rounded-lg hover:bg-red-700"
                  >
                    <ArrowUpTrayIcon className="h-4 w-4 text-red-400" />
                  </button>
                  <button
                    onClick={async () => {
                      const token = localStorage.getItem("token");
                      await fetchTransactions(i.store_id, i.product_id, token);
                      setModal({
                        open: true,
                        type: "view",
                        storeId: i.store_id,
                        productId: i.product_id,
                      });
                    }}
                    className="p-2 rounded-lg hover:bg-zinc-700"
                  >
                    <EyeIcon className="h-4 w-4 text-zinc-400" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal nhập/xuất kho */}
      {modal.open && (modal.type === "import" || modal.type === "export") && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-zinc-900 rounded-lg p-6 w-96 shadow-lg text-white">
            <h2 className="text-lg font-semibold mb-4">
              {modal.type === "import" ? "Nhập kho" : "Xuất kho"}
            </h2>
            <div className="space-y-3">
              <input
                type="number"
                placeholder="Số lượng"
                className="w-full px-3 py-2 border rounded-lg bg-zinc-800 text-white"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
              />
              {modal.type === "import" && (
                <input
                  type="number"
                  placeholder="Giá mỗi sản phẩm"
                  className="w-full px-3 py-2 border rounded-lg bg-zinc-800 text-white"
                  value={form.purchase_price}
                  onChange={(e) =>
                    setForm({ ...form, purchase_price: e.target.value })
                  }
                />
              )}
              {modal.type === "import" &&
                form.quantity &&
                form.purchase_price && (
                  <div className="text-sm font-medium">
                    Tổng tiền:{" "}
                    <span className="text-emerald-400 font-semibold">
                      {Number(form.quantity) * Number(form.purchase_price)} đ
                    </span>
                  </div>
                )}
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() =>
                  setModal({
                    open: false,
                    type: "",
                    storeId: null,
                    productId: null,
                  })
                }
                className="px-4 py-2 rounded-lg bg-zinc-700 text-white hover:bg-zinc-600"
              >
                Hủy
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem lịch sử nhập/xuất */}
      {modal.open && modal.type === "view" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-zinc-900 rounded-lg p-6 w-[600px] shadow-lg text-white">
            <h2 className="text-lg font-semibold mb-4">
              Lịch sử nhập/xuất kho
            </h2>
            {/* Vùng cuộn cho bảng */}
            <div className="max-h-[60vh] overflow-y-auto">
              <table className="min-w-full text-sm">
                <thead className="sticky top-0 bg-zinc-900">
                  <tr>
                    <th className="py-2 px-3">Loại</th>
                    <th className="py-2 px-3">Số lượng</th>
                    <th className="py-2 px-3">Giá</th>
                    <th className="py-2 px-3">Ngày</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t.id_tx}>
                      <td className="py-2 px-3">
                        {t.type === "import" ? "Nhập" : "Xuất"}
                      </td>
                      <td className="py-2 px-3">{t.quantity}</td>
                      <td className="py-2 px-3">
                        {t.purchase_price} đ{" "}
                        {t.type === "import" ? "(giá nhập)" : "(giá vốn)"}
                      </td>
                      <td className="py-2 px-3">
                        {new Date(t.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end mt-4">
              <button
                onClick={() =>
                  setModal({
                    open: false,
                    type: "",
                    storeId: null,
                    productId: null,
                  })
                }
                className="px-4 py-2 rounded-lg bg-zinc-700 text-white hover:bg-zinc-600"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
