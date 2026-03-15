import { useEffect, useState } from "react";
import axios from "axios";
import Header from "../../components/Header";
import { API } from "../../api/config";

export default function UserPackages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    axios
      .get(API.GET_USER_PACKAGES, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setPackages(res.data);
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        Loading packages...
      </div>
    );

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-900 text-white p-10">
        <h1 className="text-3xl font-bold mb-10">📦 Gói đã đăng ký</h1>

        {packages.length === 0 && (
          <div className="text-gray-400">Bạn chưa đăng ký gói nào.</div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {packages.map((item) => (
            <div
              key={item.id}
              className="bg-gray-800 p-6 rounded-2xl shadow-xl border border-gray-700"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">{item.package_name}</h2>

                <span
                  className={`px-3 py-1 rounded-full text-sm ${
                    item.status === "active" ? "bg-green-600" : "bg-red-600"
                  }`}
                >
                  {item.status.toUpperCase()}
                </span>
              </div>

              <div className="mt-4 space-y-2 text-sm text-gray-300">
                <p>
                  <span className="font-medium text-white">Giá:</span>{" "}
                  {item.price} VND
                </p>

                <p>
                  <span className="font-medium text-white">Bắt đầu:</span>{" "}
                  {new Date(item.start_date).toLocaleDateString()}
                </p>

                <p>
                  <span className="font-medium text-white">Hết hạn:</span>{" "}
                  {item.end_date
                    ? new Date(item.end_date).toLocaleDateString()
                    : "Không giới hạn"}
                </p>

                {item.blockchain_tx && (
                  <p className="break-all">
                    <span className="font-medium text-white">
                      Blockchain TX:
                    </span>{" "}
                    <a
                      href={`https://sepolia.etherscan.io/tx/${item.blockchain_tx}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-400"
                    >
                      {item.blockchain_tx}
                    </a>
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
