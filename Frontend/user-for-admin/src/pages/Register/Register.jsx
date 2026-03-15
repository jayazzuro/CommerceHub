import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import axios from "axios";
import { API } from "../../api/config";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirm_password) {
      alert("Mật khẩu nhập lại không khớp");
      return;
    }

    try {
      const res = await axios.post(API.REGISTER_USER, form);

      alert("Đăng ký thành công");
      navigate("/login");
    } catch (error) {
      const msg = error.response?.data?.message || "Đăng ký thất bại";
      alert(msg);
    }
  };

  return (
    <>
      <Header />
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md">
          <h2 className="text-2xl font-bold text-center mb-6">
            Đăng ký tài khoản
          </h2>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <input
              name="full_name"
              placeholder="Họ và tên"
              className="w-full px-4 py-2 border rounded-lg"
              onChange={handleChange}
              required
            />

            <input
              name="phone"
              placeholder="Số điện thoại"
              className="w-full px-4 py-2 border rounded-lg"
              onChange={handleChange}
            />

            <input
              name="email"
              type="email"
              placeholder="Email"
              className="w-full px-4 py-2 border rounded-lg"
              onChange={handleChange}
              required
            />

            <input
              name="password"
              type="password"
              placeholder="Mật khẩu"
              className="w-full px-4 py-2 border rounded-lg"
              onChange={handleChange}
              required
            />

            <input
              name="confirm_password"
              type="password"
              placeholder="Nhập lại mật khẩu"
              className="w-full px-4 py-2 border rounded-lg"
              onChange={handleChange}
              required
            />

            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
            >
              Đăng ký
            </button>
          </form>

          <p className="text-center text-sm mt-4">
            Đã có tài khoản?{" "}
            <Link to="/login" className="text-blue-600 hover:underline">
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
