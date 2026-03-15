import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import axios from "axios";
import { API } from "../../api/config";

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        const res = await axios.get(API.PACKAGE_USER);
        setPackages(res.data);
      } catch (error) {
        alert("Không thể tải danh sách gói dịch vụ");
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const handleRegisterPackage = (packageId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Vui lòng đăng nhập trước");
      navigate("/login");
      return;
    }

    navigate(`/contract/${packageId}`);
  };

  return (
    <>
      <Header />

      <div className="bg-gray-50 py-16 min-h-screen">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800">Gói dịch vụ</h1>
            <p className="text-gray-600 mt-3">
              Chọn gói phù hợp với nhu cầu của bạn
            </p>
          </div>

          {loading && (
            <p className="text-center text-gray-500">Đang tải gói dịch vụ...</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`rounded-xl border p-8 shadow-sm bg-white flex flex-col transition
                  ${pkg.highlight ? "border-indigo-600 scale-105" : ""}
                `}
              >
                <h2 className="text-2xl font-bold text-gray-800">{pkg.name}</h2>

                <p className="text-gray-500 mt-2">{pkg.desc}</p>

                <div className="text-3xl font-bold text-indigo-600 mt-4">
                  {pkg.price}
                </div>

                <ul className="mt-6 space-y-3 flex-1">
                  {pkg.features.map((f, i) => (
                    <li key={i} className="flex items-center text-gray-600">
                      ✅ <span className="ml-2">{f}</span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => handleRegisterPackage(pkg.id)}
                  className={`mt-6 py-2 rounded-lg font-semibold transition
                    ${
                      pkg.highlight
                        ? "bg-indigo-600 text-white hover:bg-indigo-700"
                        : "border border-indigo-600 text-indigo-600 hover:bg-indigo-50"
                    }
                  `}
                >
                  Đăng ký gói
                </button>
              </div>
            ))}
          </div>

          {!loading && packages.length === 0 && (
            <p className="text-center text-gray-500">Chưa có gói dịch vụ nào</p>
          )}
        </div>
      </div>
    </>
  );
}
