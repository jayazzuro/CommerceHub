import { useEffect, useState } from "react";
import { API } from "../../api/config";
import Header from "../../components/Header";
import axios from "axios";

export default function PaymentSuccess() {
  const [invoice, setInvoice] = useState(null);

  useEffect(() => {
    const orderId = new URLSearchParams(window.location.search).get("orderId");

    axios
      .get(API.INVOICE(orderId))
      .then((res) => {
        const data = res.data;

        setInvoice({
          orderId: data.order_id,
          contractId: data.contract_id,
          amount: data.amount,
          status: data.status,
          method: data.method,
        });
      })
      .catch((err) => console.log(err));
  }, []);

  if (!invoice) return <h2>Loading invoice...</h2>;

  return (
    <>
      <Header></Header>
      <div
        style={{
          minHeight: "100vh",
          background: "#f4f6f9",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontFamily: "Arial",
        }}
      >
        <div
          style={{
            background: "#fff",
            padding: "40px",
            borderRadius: "12px",
            boxShadow: "0 8px 30px rgba(0,0,0,0.1)",
            width: "500px",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: "20px" }}>
            <div
              style={{
                width: "70px",
                height: "70px",
                borderRadius: "50%",
                background: "#e6f9f0",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                margin: "0 auto",
                fontSize: "30px",
                color: "green",
              }}
            >
              ✓
            </div>

            <h2 style={{ marginTop: "15px", color: "#333" }}>
              Thanh toán thành công
            </h2>
            <p style={{ color: "#777" }}>Hợp đồng của bạn đã được kích hoạt</p>
          </div>

          <hr />

          <div style={{ marginTop: "20px", lineHeight: "30px" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Mã giao dịch</span>
              <b>{invoice.orderId}</b>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Mã hợp đồng</span>
              <b>{invoice.contractId}</b>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Số tiền</span>
              <b>{Number(invoice.amount).toLocaleString()} VNĐ</b>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Phương thức</span>
              <b>{invoice.method}</b>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Trạng thái</span>
              <b style={{ color: "green" }}>{invoice.status}</b>
            </div>
          </div>

          <button
            style={{
              marginTop: "25px",
              width: "100%",
              padding: "12px",
              borderRadius: "8px",
              border: "none",
              background: "#4CAF50",
              color: "#fff",
              fontSize: "16px",
              cursor: "pointer",
            }}
            onClick={() => (window.location.href = "/")}
          >
            Về trang chủ
          </button>
        </div>
      </div>
    </>
  );
}
