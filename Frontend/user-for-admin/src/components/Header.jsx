import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

export default function Header() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <header className="bg-white border-b shadow-sm">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <div
          className="text-xl font-bold text-indigo-600 cursor-pointer"
          onClick={() => navigate("/")}
        >
          BlockContract
        </div>

        {/* Menu */}
        <nav className="flex items-center gap-6">
          <Link to="/" className="text-gray-600 hover:text-indigo-600">
            Trang chủ
          </Link>

          <Link to="/packages" className="text-gray-600 hover:text-indigo-600">
            Gói dịch vụ
          </Link>

          {/* CHƯA LOGIN */}
          {!user && (
            <>
              <Link to="/login" className="text-gray-600 hover:text-indigo-600">
                Đăng nhập
              </Link>

              <button
                onClick={() => navigate("/register")}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
              >
                Đăng ký
              </button>
            </>
          )}

          {/* ĐÃ LOGIN */}
          {user && (
            <div className="flex items-center gap-4">
              <span className="text-gray-700 font-medium">
                👋 {user.full_name}
              </span>

              <Link
                to="/UserPackages"
                className="text-gray-600 hover:text-indigo-600"
              >
                Gói Đã Đăng Ký
              </Link>

              <button
                onClick={handleLogout}
                className="text-red-500 hover:underline"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
