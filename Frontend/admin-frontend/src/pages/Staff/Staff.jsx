import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { API, IMG_AVATAR } from "../../api/config";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  UserIcon,
} from "@heroicons/react/24/outline";

export default function EmplSyees() {
  const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const [newEmployee, setNewEmployee] = useState({
    full_name: "",
    email: "",
    phone: "",
    position: "",

    image: "",
  });
  const positions = ["Quản lý", "Nhân viên"];

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      const decoded = jwtDecode(token);
      const storeId = decoded.store_id;
      axios
        .get(API.GET_EMPLOYEES(storeId), {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setEmployees(res.data.employees))
        .catch((err) => console.error("Lỗi lấy danh sách NV:", err));
    }
  }, []);

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
    const storeId = decoded.store_id;

    if (!newEmployee.full_name || !newEmployee.phone || !newEmployee.position) {
      alert("Vui lòng nhập đủ Họ tên, SĐT và Chức vụ.");
      return;
    }

    const formData = new FormData();
    formData.append("full_name", newEmployee.full_name);
    formData.append("email", newEmployee.email || "");
    formData.append("phone", newEmployee.phone);
    formData.append("position", newEmployee.position);

    if (newEmployee.image instanceof File) {
      formData.append("image", newEmployee.image);
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    };

    try {
      if (editing) {
        const res = await axios.put(
          API.UPDATE_EMPLOYEE(storeId, editing.id_employee),
          formData,
          { headers }
        );

        setEmployees(
          employees.map((e) =>
            e.id_employee === editing.id_employee ? res.data.employee : e
          )
        );
        setEditing(null);
      } else {
        const res = await axios.post(API.INSERT_EMPLOYEE(storeId), formData, {
          headers,
        });
        setEmployees([...employees, res.data.employee]);
      }
      setShowModal(false);
      setNewEmployee({
        full_name: "",
        email: "",
        phone: "",
        position: "",
        image: "",
      });
    } catch (err) {
      alert("Lưu thông tin nhân viên thất bại");
    }
  };

  const handleDelete = async (id_employee) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa nhân viên này?")) return;

    const token = localStorage.getItem("token");
    const decoded = jwtDecode(token);
    const storeId = decoded.store_id;

    try {
      await axios.delete(API.DELETE_EMPLOYEE(storeId, id_employee), {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEmployees(employees.filter((e) => e.id_employee !== id_employee));
    } catch (err) {
      alert("Xóa nhân viên thất bại");
    }
  };

  const filtered = employees.filter(
    (e) =>
      e.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (e.phone && e.phone.includes(search)) ||
      (e.email && e.email.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-6">
      {/* Search + Add */}
      <div className="flex items-center gap-2 mb-6">
        <MagnifyingGlassIcon className="h-5 w-5 text-white" />
        <input
          type="text"
          placeholder="Tìm theo tên, SĐT, email..."
          className="flex-1 px-3 py-2 rounded-lg border border-zinc-700 
                     bg-zinc-800 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-lg 
                     bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 
                     text-white font-medium shadow hover:opacity-90 transition"
          onClick={() => {
            setEditing(null);
            setNewEmployee({
              full_name: "",
              email: "",
              phone: "",
              position: "",

              image: "",
            });
            setShowModal(true);
          }}
        >
          <PlusIcon className="h-5 w-5" />
          Thêm nhân viên
        </button>
      </div>

      {/* Employee list Table */}
      <div className="overflow-x-auto rounded-lg border border-zinc-700">
        <table className="min-w-full text-sm bg-zinc-900 text-white">
          <thead className="bg-zinc-800">
            <tr>
              <th className="py-3 px-4 text-center">Avatar</th>
              <th className="py-3 px-4 text-left">Họ tên</th>
              <th className="py-3 px-4 text-left">Chức vụ</th>
              <th className="py-3 px-4 text-left">Liên hệ</th>
              <th className="py-3 px-4 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center py-4 text-gray-500">
                  Không tìm thấy nhân viên nào.
                </td>
              </tr>
            ) : (
              filtered.map((emp) => (
                <tr
                  key={emp.id_employee}
                  className="border-b border-zinc-700 hover:bg-zinc-800 transition"
                >
                  <td className="py-3 px-4 text-center">
                    {emp.image ? (
                      <img
                        src={IMG_AVATAR(emp.image)}
                        alt={emp.full_name}
                        className="h-10 w-10 object-cover rounded-full mx-auto ring-1 ring-zinc-600"
                      />
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-zinc-700 flex items-center justify-center mx-auto">
                        <UserIcon className="h-6 w-6 text-gray-400" />
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 font-medium">{emp.full_name}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 rounded bg-zinc-700 text-xs">
                      {emp.position}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-300">
                    <div className="text-xs">{emp.email}</div>
                    <div className="text-xs font-mono">{emp.phone}</div>
                  </td>

                  <td className="py-3 px-4 flex justify-center gap-2">
                    <button
                      className="p-2 bg-yellow-600/80 text-white rounded hover:bg-yellow-600 transition"
                      onClick={() => {
                        setEditing(emp);
                        setNewEmployee(emp);
                        setShowModal(true);
                      }}
                    >
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button
                      className="p-2 bg-red-600/80 text-white rounded hover:bg-red-600 transition"
                      onClick={() => handleDelete(emp.id_employee)}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-zinc-900 p-6 rounded-xl shadow-2xl w-full max-w-md border border-zinc-700">
            <h2 className="text-xl font-bold mb-5 text-white flex items-center gap-2">
              {editing ? (
                <PencilIcon className="h-5 w-5" />
              ) : (
                <PlusIcon className="h-5 w-5" />
              )}
              {editing ? "Cập nhật thông tin" : "Thêm nhân viên mới"}
            </h2>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 ml-1">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  placeholder="Nguyễn Văn A"
                  className="w-full p-2 mt-1 rounded-lg border border-zinc-700 bg-zinc-800 text-white focus:border-indigo-500 outline-none"
                  value={newEmployee.full_name}
                  onChange={(e) =>
                    setNewEmployee({
                      ...newEmployee,
                      full_name: e.target.value,
                    })
                  }
                />
              </div>

              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-xs text-gray-400 ml-1">
                    Số điện thoại *
                  </label>
                  <input
                    type="text"
                    placeholder="09xxx..."
                    className="w-full p-2 mt-1 rounded-lg border border-zinc-700 bg-zinc-800 text-white focus:border-indigo-500 outline-none"
                    value={newEmployee.phone}
                    onChange={(e) =>
                      setNewEmployee({ ...newEmployee, phone: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-400 ml-1">Email</label>
                <input
                  type="email"
                  placeholder="email@example.com"
                  className="w-full p-2 mt-1 rounded-lg border border-zinc-700 bg-zinc-800 text-white focus:border-indigo-500 outline-none"
                  value={newEmployee.email}
                  onChange={(e) =>
                    setNewEmployee({ ...newEmployee, email: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 ml-1">Chức vụ *</label>
                <select
                  className="w-full p-2 mt-1 rounded-lg border border-zinc-700 bg-zinc-800 text-white focus:border-indigo-500 outline-none"
                  value={newEmployee.position}
                  onChange={(e) =>
                    setNewEmployee({ ...newEmployee, position: e.target.value })
                  }
                >
                  <option value="">-- Chọn chức vụ --</option>
                  {positions.map((pos) => (
                    <option key={pos} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>

              {/* Phần Upload Ảnh */}
              <div className="pt-2 border-t border-zinc-700">
                <label className="text-xs text-gray-400 ml-1 mb-1 block">
                  Ảnh đại diện
                </label>

                {/* Preview Ảnh hiện tại hoặc ảnh mới chọn */}
                <div className="flex items-center gap-4 mb-2">
                  {(newEmployee.image || (editing && editing.image)) && (
                    <img
                      src={
                        newEmployee.image instanceof File
                          ? URL.createObjectURL(newEmployee.image)
                          : IMG_AVATAR(newEmployee.image)
                      }
                      alt="Preview"
                      className="h-16 w-16 object-cover rounded-full ring-2 ring-indigo-500"
                    />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="text-sm text-gray-400 file:mr-4 file:py-2 file:px-4
                                  file:rounded-full file:border-0
                                  file:text-sm file:font-semibold
                                  file:bg-zinc-700 file:text-white
                                  hover:file:bg-zinc-600"
                    onChange={(e) =>
                      setNewEmployee({
                        ...newEmployee,
                        image: e.target.files[0],
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-zinc-700">
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditing(null);
                }}
                className="px-4 py-2 rounded-lg bg-zinc-700 text-white hover:bg-zinc-600 transition"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-500/30 transition"
              >
                {editing ? "Lưu thay đổi" : "Thêm mới"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
