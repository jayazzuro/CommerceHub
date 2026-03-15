import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Header from "../../components/Header";
import axios from "axios";
import { API } from "../../api/config";

export default function Payment() {
  const { contractId } = useParams();

  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    const fetchContract = async () => {
      try {
        const res = await axios.get(API.PUBLIC_CONTRACT(contractId));
        setContract(res.data.contract);
      } catch {
        alert("Không tải được thông tin hợp đồng");
      } finally {
        setLoading(false);
      }
    };

    fetchContract();
  }, [contractId]);

  const handlePay = async () => {
    try {
      setPaying(true);

      const res = await axios.post(API.CREATE_PAYMENT, {
        contractId,
        amount: contract.amount,
      });

      // redirect tới MoMo
      window.location.href = res.data.payUrl;
    } catch (err) {
      alert("Không thể tạo thanh toán MoMo");
    } finally {
      setPaying(false);
    }
  };

  if (loading)
    return (
      <>
        <Header />
        <div className="text-center mt-20 text-lg">Đang tải...</div>
      </>
    );

  if (!contract)
    return (
      <>
        <Header />
        <div className="text-center mt-20 text-red-500 text-lg">
          Không tìm thấy hợp đồng
        </div>
      </>
    );

  return (
    <>
      <Header />

      <div className="min-h-screen bg-gray-50 flex justify-center py-12 px-4">
        <div className="w-full max-w-xl bg-white shadow-xl rounded-2xl p-10">
          <h1 className="text-2xl font-bold text-center mb-6">
            Thanh toán hợp đồng
          </h1>

          {/* CONTRACT INFO */}
          <div className="bg-pink-50 p-5 rounded-xl mb-6 space-y-2">
            <p>
              <b>Mã hợp đồng:</b> {contract.id}
            </p>
            <p>
              <b>Gói dịch vụ:</b> {contract.packageName}
            </p>
            <p>
              <b>Số tiền:</b>{" "}
              <span className="text-lg font-semibold text-pink-600">
                {Number(contract?.amount || 0).toLocaleString()} VND
              </span>
            </p>
            <p>
              <b>Trạng thái:</b>
              <span className="text-orange-500 font-semibold ml-2">
                Chờ thanh toán
              </span>
            </p>
          </div>

          {/* NOTICE */}
          <div className="border rounded-xl p-4 mb-6 text-sm text-gray-600">
            Bạn sẽ được chuyển đến ví MoMo để hoàn tất thanh toán. Sau khi thanh
            toán thành công, hợp đồng sẽ tự động kích hoạt.
          </div>

          {/* PAYMENT BUTTON */}
          <button
            onClick={handlePay}
            disabled={paying}
            className={`w-full py-3 rounded-xl text-white font-semibold transition shadow-lg
            ${
              paying
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-pink-600 hover:bg-pink-700"
            }`}
          >
            {paying ? "Đang chuyển hướng..." : "Thanh toán bằng MoMo"}
          </button>

          {/* MOMO BRAND */}
          <div className="flex items-center justify-center gap-2 mt-6 text-sm text-gray-400">
            <span>Thanh toán bảo mật bởi</span>
            <span className="font-semibold text-pink-600">MoMo</span>
          </div>
        </div>
      </div>
    </>
  );
}
