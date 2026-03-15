import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API } from "../../api/config";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        API.LOGIN,
        { email, password },
        { headers: { "Content-Type": "application/json" } }
      );
      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
      }
      if (res.data.user && res.data.user.id) {
        if (res.data.user.role === "admin") {
          navigate("/dashboard", { replace: true });
        } else {
          alert("Bạn không có quyền đăng nhập (chỉ Admin).");
          localStorage.removeItem("token");
        }
      }
    } catch (err) {
      if (err.response) {
        switch (err.response.status) {
          case 403:
            alert(err.response.data.message || "Tài khoản đã bị tạm khóa");
            break;
          case 401:
            alert(err.response.data.message || "Sai mật khẩu!");
            break;
          case 404:
            alert(err.response.data.message || "Email không tồn tại!");
            break;
          default:
            alert(err.response.data.message || "Đăng nhập thất bại. Vui lòng thử lại!");
        }
      } else {
        alert("Không thể kết nối đến server!");
      }
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gradient-to-br from-indigo-700 via-purple-600 to-pink-500 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-cyan-400/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/2 -right-40 w-[500px] h-[500px] bg-emerald-400/20 rounded-full blur-[120px] animate-spin-slow"></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-400/20 rounded-full blur-[160px] animate-pulse"></div>
        <div className="absolute inset-0 bg-[url('https://www.toptal.com/designers/subtlepatterns/patterns/dot-grid.png')] opacity-10"></div>
      </div>

      {/* Login card */}
      <form
        onSubmit={handleLogin}
        className="relative z-10 w-[380px] bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/30"
      >
        <h2 className="text-3xl font-bold text-center mb-6 text-zinc-900 dark:text-zinc-100 tracking-tight">
          Đăng nhập
        </h2>

        <div className="mb-5">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Email
          </label>
          <input
            type="email"
            placeholder="Nhập email"
            className="w-full px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/70 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Mật khẩu
          </label>
          <input
            type="password"
            placeholder="Nhập mật khẩu"
            className="w-full px-4 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/70 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          className="w-full py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 via-sky-500 to-emerald-500 text-white font-semibold shadow-lg hover:opacity-90 transition"
        >
          Đăng nhập
        </button>

        <p className="mt-6 text-xs text-center text-zinc-500 dark:text-zinc-400">
          © 2025 StoreAdmin. All rights reserved.
        </p>
      </form>
    </div>
  );
};


export default Login;
