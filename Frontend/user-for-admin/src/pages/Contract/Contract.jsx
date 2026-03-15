import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import axios from "axios";
import { API } from "../../api/config";

export default function Contract() {
  const { packageId } = useParams();
  const navigate = useNavigate();

  const [pkg, setPkg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [owner, setOwner] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [store, setStore] = useState({
    name: "",
    address: "",
  });

  useEffect(() => {
    const fetchPackage = async () => {
      try {
        const res = await axios.get(API.PACKAGE_USER);
        const found = res.data.find((p) => p.id == packageId);
        setPkg(found);
      } catch (err) {
        alert("Không thể tải thông tin gói");
      } finally {
        setLoading(false);
      }
    };

    fetchPackage();
  }, [packageId]);

  const validateForm = () => {
    if (!owner.name.trim()) return "Vui lòng nhập tên chủ sở hữu";
    if (!owner.email.trim()) return "Vui lòng nhập email";
    if (!/\S+@\S+\.\S+/.test(owner.email)) return "Email không hợp lệ";
    if (!store.name.trim()) return "Vui lòng nhập tên cửa hàng";
    return null;
  };

  const handleSignAndPay = async () => {
    const error = validateForm();
    if (error) {
      alert(error);
      return;
    }

    try {
      setSubmitting(true);
      const token = localStorage.getItem("token");

      const storeRes = await axios.post(
        API.CREATE_STORE,
        {
          name: store.name,
          address: store.address,
          owner: owner,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const storeId = storeRes.data.store.id_store;

      const contractRes = await axios.post(
        API.REGISTER_PACKAGE(packageId),
        { store_id: storeId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert("Hợp đồng đã ký. Vui lòng thanh toán.");

      navigate(`/payment/${contractRes.data.contractId}`);
    } catch (err) {
      console.error("ERROR:", err.response?.data || err.message);
      alert(err.response?.data?.message || "Ký hợp đồng thất bại");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading)
    return (
      <>
        <Header />
        <div className="text-center mt-20 text-lg">Đang tải...</div>
      </>
    );

  if (!pkg)
    return (
      <>
        <Header />
        <div className="text-center mt-20 text-red-500 text-lg">
          Không tìm thấy gói dịch vụ
        </div>
      </>
    );

  return (
    <>
      <Header />

      <div className="min-h-screen bg-gray-50 py-12 px-4 flex justify-center">
        <div className="w-full max-w-3xl bg-white shadow-xl rounded-2xl p-10">
          <h1 className="text-2xl font-bold text-center mb-6">
            Đăng ký sử dụng dịch vụ
          </h1>

          {/* PACKAGE */}
          <div className="bg-indigo-50 p-5 rounded-xl mb-8">
            <p>
              <b>Gói:</b> {pkg.name}
            </p>
            <p>
              <b>Giá:</b> {pkg.price}
            </p>
          </div>

          {/* OWNER */}
          <h2 className="font-semibold text-lg mb-3">Thông tin chủ sở hữu</h2>

          <div className="space-y-3 mb-6">
            <input
              placeholder="Tên chủ sở hữu"
              className="input"
              value={owner.name}
              onChange={(e) => setOwner({ ...owner, name: e.target.value })}
            />

            <input
              type="email"
              placeholder="Email"
              className="input"
              value={owner.email}
              onChange={(e) => setOwner({ ...owner, email: e.target.value })}
            />

            <input
              placeholder="Số điện thoại"
              className="input"
              value={owner.phone}
              onChange={(e) => setOwner({ ...owner, phone: e.target.value })}
            />
          </div>

          {/* STORE */}
          <h2 className="font-semibold text-lg mb-3">Thông tin cửa hàng</h2>

          <div className="space-y-3 mb-8">
            <input
              placeholder="Tên cửa hàng"
              className="input"
              value={store.name}
              onChange={(e) => setStore({ ...store, name: e.target.value })}
            />

            <input
              placeholder="Địa chỉ cửa hàng"
              className="input"
              value={store.address}
              onChange={(e) => setStore({ ...store, address: e.target.value })}
            />
          </div>

          <div className="border rounded-xl p-5 mb-6 text-sm text-gray-600">
            Hợp đồng sẽ được ký điện tử và chỉ kích hoạt sau khi thanh toán
            thành công.
          </div>

          <button
            onClick={handleSignAndPay}
            disabled={submitting}
            className={`w-full py-3 rounded-xl text-white font-semibold shadow-lg transition
              ${
                submitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95"
              }`}
          >
            {submitting ? "Đang xử lý..." : "Ký hợp đồng & Thanh toán"}
          </button>
        </div>
      </div>
    </>
  );
}
