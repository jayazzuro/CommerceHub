import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { API, IMG_PRODUCT } from "../../api/config";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";

export default function Products() {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    id_cat: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;

      axios
        .get(API.GET_PRODUCTS(storeId), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setProducts(res.data.products));

      axios
        .get(API.GET_CATEGORIES(storeId), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setCategories(res.data.categories));
    }
  }, []);

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
    const storeId = decoded.store_id;

    if (!newProduct.name || !newProduct.price || !newProduct.id_cat) {
      alert("Vui lòng nhập đủ Tên, Giá và Thể loại.");
      return;
    }

    const formData = new FormData();
    formData.append("name", newProduct.name);
    formData.append("description", newProduct.description || "");
    formData.append("price", Number(newProduct.price));
    formData.append("id_cat", Number(newProduct.id_cat));
    if (newProduct.image instanceof File) {
      formData.append("image", newProduct.image);
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    };

    try {
      if (editing) {
        const res = await axios.put(
          API.UPDATE_PRODUCT(storeId, editing.id_prod),
          formData,
          { headers }
        );
        setProducts(
          products.map((p) =>
            p.id_prod === editing.id_prod ? res.data.product : p
          )
        );
        setEditing(null);
      } else {
        const res = await axios.post(API.INSERT_PRODUCTS(storeId), formData, {
          headers,
        });
        setProducts([...products, res.data.product]);
      }
      setShowModal(false);
      setNewProduct({
        name: "",
        description: "",
        price: "",
        image: "",
        id_cat: "",
      });
    } catch (err) {
      console.error(err);
      alert("Lưu sản phẩm thất bại");
    }
  };

  const handleDelete = async (id_prod) => {
    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
    const storeId = decoded.store_id;

    try {
      await axios.delete(API.DELETE_PRODUCT(storeId, id_prod), {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(products.filter((p) => p.id_prod !== id_prod));
    } catch (err) {
      alert("Xóa sản phẩm thất bại");
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description &&
        p.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6">
      {/* Search + Add */}
      <div className="flex items-center gap-2 mb-6">
        <MagnifyingGlassIcon className="h-5 w-5 text-white" />
        <input
          type="text"
          placeholder="Tìm kiếm sản phẩm..."
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-700 
                     bg-zinc-800 text-white placeholder-gray-400"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg 
                     bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 
                     text-white font-medium shadow hover:opacity-90 transition"
          onClick={() => {
            setEditing(null);
            setNewProduct({
              name: "",
              description: "",
              price: "",
              quantity: "",
              image: "",
              id_cat: "",
            });
            setShowModal(true);
          }}
        >
          <PlusIcon className="h-5 w-5" />
          Thêm sản phẩm
        </button>
      </div>

      {/* Product list */}
      <table className="min-w-full text-sm bg-zinc-900 text-white rounded-lg overflow-hidden">
        <thead>
          <tr className="border-b border-zinc-700">
            <th className="py-3 px-4 text-left">Tên</th>
            <th className="py-3 px-4 text-left">Mô tả</th>
            <th className="py-3 px-4 text-center">Giá</th>
            <th className="py-3 px-4 text-left">Thể loại</th>
            <th className="py-3 px-4 text-center">Ảnh</th>
            <th className="py-3 px-4 text-center">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((p) => (
            <tr
              key={p.id_prod}
              className="border-b border-zinc-700 hover:bg-zinc-800 transition"
            >
              <td className="py-3 px-4">{p.name}</td>
              <td className="py-3 px-4">{p.description}</td>
              <td className="py-3 px-4 text-center">{p.price}</td>
              <td className="py-3 px-4">
                {categories.find((c) => c.id_cat === p.id_cat)?.name}
              </td>
              <td className="py-3 px-4 text-center">
                {p.image && (
                  <img
                    src={IMG_PRODUCT(p.image)}
                    alt={p.name}
                    className="h-16 w-16 object-cover rounded mx-auto ring-1 ring-zinc-700"
                  />
                )}
              </td>
              <td className="py-3 px-4 flex justify-center gap-2">
                <button
                  className="p-2 bg-yellow-500 text-white rounded hover:opacity-80"
                  onClick={() => {
                    setEditing(p);
                    setNewProduct(p);
                    setShowModal(true);
                  }}
                >
                  <PencilIcon className="h-4 w-4" />
                </button>
                <button
                  className="p-2 bg-red-600 text-white rounded hover:opacity-80"
                  onClick={() => handleDelete(p.id_prod)}
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal thêm/cập nhật */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-zinc-900 p-6 rounded-xl shadow-lg w-96 backdrop-blur">
            <h2 className="text-xl font-bold mb-4 text-white">
              {editing ? "Cập nhật sản phẩm" : "Thêm sản phẩm mới"}
            </h2>

            <input
              type="text"
              placeholder="Tên sản phẩm"
              className="w-full mb-3 p-2 rounded-lg border border-zinc-700 
                         bg-zinc-800 text-white placeholder-gray-400"
              value={newProduct.name}
              onChange={(e) =>
                setNewProduct({ ...newProduct, name: e.target.value })
              }
            />
            <textarea
              placeholder="Mô tả"
              className="w-full mb-3 p-2 rounded-lg border border-zinc-700 
                         bg-zinc-800 text-white placeholder-gray-400"
              value={newProduct.description}
              onChange={(e) =>
                setNewProduct({ ...newProduct, description: e.target.value })
              }
            />
            <input
              type="number"
              placeholder="Giá"
              className="w-full mb-3 p-2 rounded-lg border border-zinc-700 
                         bg-zinc-800 text-white placeholder-gray-400"
              value={newProduct.price}
              onChange={(e) =>
                setNewProduct({ ...newProduct, price: e.target.value })
              }
            />

            <select
              className="w-full mb-3 p-2 rounded-lg border border-zinc-700 
                         bg-zinc-800 text-white"
              value={newProduct.id_cat || ""}
              onChange={(e) =>
                setNewProduct({ ...newProduct, id_cat: e.target.value })
              }
            >
              <option value="">-- Chọn thể loại --</option>
              {categories.map((c) => (
                <option key={c.id_cat} value={c.id_cat}>
                  {c.name}
                </option>
              ))}
            </select>

            {editing && editing.image && !newProduct.image && (
              <div className="mb-3">
                <img
                  src={IMG_PRODUCT(editing.image)}
                  alt="Ảnh hiện tại"
                  className="h-20 w-20 object-cover rounded ring-1 ring-zinc-700"
                />
                <p className="text-xs text-gray-300 mt-1">
                  Tên file: {editing.image}
                </p>
              </div>
            )}

            {newProduct.image && (
              <div className="mb-3">
                <img
                  src={
                    newProduct.image instanceof File
                      ? URL.createObjectURL(newProduct.image)
                      : IMG_PRODUCT(newProduct.image)
                  }
                  alt="Ảnh sản phẩm"
                  className="h-20 w-20 object-cover rounded ring-1 ring-zinc-700"
                />
                <p className="text-xs text-gray-300 mt-1">
                  {newProduct.image instanceof File
                    ? `File mới: ${newProduct.image.name}`
                    : `File hiện tại: ${newProduct.image}`}
                </p>
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              className="w-full mb-3 p-2 rounded-lg border border-zinc-700 
                         bg-zinc-800 text-white"
              onChange={(e) =>
                setNewProduct({ ...newProduct, image: e.target.files[0] })
              }
            />

            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditing(null);
                  setNewProduct({
                    name: "",
                    description: "",
                    price: "",
                    image: "",
                    id_cat: "",
                  });
                }}
                className="px-4 py-2 rounded-lg bg-gray-300 dark:bg-zinc-700 
                           text-zinc-900 dark:text-white hover:opacity-80 transition"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-lg bg-gradient-to-r 
                           from-indigo-600 via-sky-500 to-emerald-500 
                           text-white font-medium shadow hover:opacity-90 transition"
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
