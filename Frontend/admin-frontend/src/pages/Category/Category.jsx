import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { API } from "../../api/config";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

export default function CategoryPage() {
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [newCate, setNewCate] = useState({ name: "" });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;
      axios
        .get(API.GET_CATEGORIES(storeId), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setCategories(res.data.categories))
        .catch((err) => console.error(err));
    }
  }, []);

  const handleSave = () => {
    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
    const storeId = decoded.store_id;

    if (editing) {
      axios
        .put(API.UPDATE_CATEGORY(storeId, editing.id_cat), newCate, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setCategories(
            categories.map((c) =>
              c.id_cat === editing.id_cat ? res.data.category : c
            )
          );
          setShowModal(false);
          setEditing(null);
          setNewCate({ name: "" });
        });
    } else {
      axios
        .post(API.ADD_CATEGORY(storeId), newCate, {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          setCategories([...categories, res.data.category]);
          setShowModal(false);
          setNewCate({ name: "" });
        });
    }
  };

  const handleDelete = (id_cat) => {
    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
    const storeId = decoded.store_id;

    axios
      .delete(API.DELETE_CATEGORY(storeId, id_cat), {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(() => {
        setCategories(categories.filter((c) => c.id_cat !== id_cat));
      });
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Quản lý thể loại
        </h1>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 text-white font-medium shadow hover:opacity-90 transition"
          onClick={() => setShowModal(true)}
        >
          <PlusIcon className="h-5 w-5" />
          Thêm thể loại
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 mb-6">
        <MagnifyingGlassIcon className="h-5 w-5 text-zinc-500" />
        <input
          type="text"
          placeholder="Tìm kiếm thể loại..."
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Category list */}
      <div className="rounded-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur shadow overflow-hidden">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 px-4 text-white">ID</th>
              <th className="py-3 px-4 text-white">Tên thể loại</th>
              <th className="py-3 px-4 text-white">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr
                key={c.id_cat}
                className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition"
              >
                <td className="py-3 px-4 text-white">{c.id_cat}</td>
                <td className="py-3 px-4 text-white">{c.name}</td>
                <td className="py-3 px-4 flex gap-2">
                  <button
                    title="Cập nhật"
                    className="p-2 rounded-lg bg-yellow-500 text-white hover:opacity-80 transition"
                    onClick={() => {
                      setEditing(c);
                      setNewCate({ name: c.name });
                      setShowModal(true);
                    }}
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    title="Xóa"
                    className="p-2 rounded-lg bg-red-600 text-white hover:opacity-80 transition"
                    onClick={() => handleDelete(c.id_cat)}
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal thêm/cập nhật */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-lg w-96 backdrop-blur">
            <h2 className="text-xl font-bold mb-4 text-zinc-900 dark:text-zinc-100">
              {editing ? "Cập nhật thể loại" : "Thêm thể loại mới"}
            </h2>
            <input
              type="text"
              placeholder="Tên thể loại"
              className="w-full mb-3 p-2 rounded-lg border border-zinc-300 dark:border-zinc-700 
                   bg-white/70 dark:bg-zinc-800/70 text-white placeholder-gray-400"
              value={newCate.name}
              onChange={(e) => setNewCate({ ...newCate, name: e.target.value })}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditing(null);
                  setNewCate({ name: "" });
                }}
                className="px-4 py-2 rounded-lg bg-gray-300 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100 hover:opacity-80 transition"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 text-white font-medium shadow hover:opacity-90 transition"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
