import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  MagnifyingGlassIcon,
  EyeIcon,
  LockClosedIcon,
  LockOpenIcon
} from "@heroicons/react/24/outline";
import { API } from "../../api/config";

export default function Owner() {
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const token = localStorage.getItem("token");

  const fetchOwners = async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await axios.get(API.GET_OWNER, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOwners(res.data.owner || []);
    } catch (err) {
      console.error("Lỗi lấy Owner:", err.response?.data || err.message);
      setOwners([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOwners();
  }, []);

  const toggleOwnerStatus = async (id_own, currentStatus) => {
    if (!token) return;

    setUpdatingId(id_own);

    try {
      // Gọi API Owner Service để lock/unlock
      const res = await axios.put(
        API.UPDATE_OWNER_STATUS(id_own),
        { is_active: !currentStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Nếu thành công
      if (res.status === 200) {
        setOwners((prev) =>
          prev.map((o) =>
            o.id_own === id_own ? { ...o, is_active: !currentStatus } : o
          )
        );
        alert(res.data.message || "Cập nhật trạng thái Owner thành công");
      } else {
        alert(res.data.message || "Cập nhật Owner thất bại");
      }
    } catch (err) {
      console.error(
        "Cập nhật Owner thất bại:",
        err.response?.data || err.message
      );
      alert("Cập nhật Owner/Store thất bại");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOwners = owners.filter(
    (o) =>
      o.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 min-h-screen bg-black text-white">
      <h1 className="text-2xl font-bold mb-6">Quản lý chủ cửa hàng</h1>

      {/* SEARCH */}
      <div className="flex items-center gap-2 mb-6 max-w-md">
        <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Tìm theo tên hoặc email..."
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-700 bg-zinc-800 text-white placeholder-gray-400"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TABLE */}
      <table className="min-w-full text-sm bg-zinc-900 rounded-lg overflow-hidden">
        <thead>
          <tr className="border-b border-zinc-700 text-left">
            <th className="py-3 px-4">Tên</th>
            <th className="py-3 px-4">Email</th>
            <th className="py-3 px-4">SĐT</th>
            <th className="py-3 px-4">Ngày tạo</th>
            <th className="py-3 px-4">Trạng thái</th>
            <th className="py-3 px-4 text-center">Thao tác</th>
          </tr>
        </thead>

        <tbody>
          {loading && (
            <tr>
              <td colSpan={6} className="text-center py-6">
                Đang tải dữ liệu...
              </td>
            </tr>
          )}

          {!loading && filteredOwners.length === 0 && (
            <tr>
              <td colSpan={6} className="text-center py-6 text-gray-400">
                Không có dữ liệu
              </td>
            </tr>
          )}

          {!loading &&
            filteredOwners.map((o) => (
              <tr
                key={o.id_own}
                className="border-b border-zinc-800 hover:bg-zinc-800 transition"
              >
                <td className="py-3 px-4 font-medium">{o.name}</td>
                <td className="py-3 px-4">{o.email}</td>
                <td className="py-3 px-4">{o.phone || "—"}</td>
                <td className="py-3 px-4">
                  {new Date(o.created_at).toLocaleDateString("vi-VN")}
                </td>
                <td className="py-3 px-4">
                  {o.is_active ? (
                    <span className="px-3 py-1 text-xs rounded-full bg-green-600">
                      Hoạt động
                    </span>
                  ) : (
                    <span className="px-3 py-1 text-xs rounded-full bg-red-600">
                      Bị khóa
                    </span>
                  )}
                </td>

                <td className="py-3 px-4 flex justify-center gap-3">
                  {/* VIEW */}
                  <button
                    title="Xem chi tiết"
                    className="text-gray-400 hover:text-white"
                    onClick={() =>
                      alert(
                        `Owner: ${o.name}\nEmail: ${o.email}\nSĐT: ${o.phone || "—"}`
                      )
                    }
                  >
                    <EyeIcon className="h-5 w-5" />
                  </button>

                  {/* LOCK / UNLOCK */}
                  <button
                    disabled={updatingId === o.id_own}
                    title={o.is_active ? "Khóa Owner" : "Mở khóa Owner"}
                    onClick={() => toggleOwnerStatus(o.id_own, o.is_active)}
                    className={`${
                      updatingId === o.id_own
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:text-yellow-300"
                    } text-yellow-400`}
                  >
                    {o.is_active ? (
                      <LockClosedIcon className="h-5 w-5" />
                    ) : (
                      <LockOpenIcon className="h-5 w-5" />
                    )}
                  </button>
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
