import { useNavigate } from "react-router-dom";
import Header from "../../components/Header";

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      <Header />

      <div className="min-h-screen bg-gray-50 text-gray-800">
        {/* Hero */}
        <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <div className="max-w-6xl mx-auto px-6 py-24 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Đăng ký dịch vụ & Ký hợp đồng điện tử
            </h1>
            <p className="text-lg md:text-xl opacity-90 mb-8">
              Nền tảng hỗ trợ đăng ký gói dịch vụ, ký hợp đồng điện tử và xác
              thực dữ liệu thông qua công nghệ blockchain nhằm đảm bảo tính minh
              bạch và an toàn.
            </p>
            <button
              onClick={() => navigate("/packages")}
              className="bg-white text-indigo-600 font-semibold px-8 py-3 rounded-lg shadow hover:bg-gray-100 transition"
            >
              Xem gói dịch vụ
            </button>
          </div>
        </section>

        {/* About */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-bold text-center mb-6">Về hệ thống</h2>
          <p className="text-center max-w-3xl mx-auto text-gray-600 leading-relaxed">
            Trong quá trình chuyển đổi số, việc đăng ký dịch vụ và quản lý hợp
            đồng cần đảm bảo tính toàn vẹn và khả năng xác thực dữ liệu. Hệ
            thống được xây dựng nhằm cung cấp giải pháp đăng ký dịch vụ trực
            tuyến, kết hợp công nghệ blockchain để xác thực hợp đồng điện tử,
            giúp tăng cường tính minh bạch và độ tin cậy.
          </p>
        </section>

        {/* Features */}
        <section className="bg-white py-16">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-center mb-12">
              Chức năng chính
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 border rounded-xl hover:shadow transition">
                <h3 className="text-xl font-semibold mb-3">
                  Đăng ký gói dịch vụ
                </h3>
                <p className="text-gray-600">
                  Người dùng có thể xem thông tin và đăng ký các gói dịch vụ
                  trực tuyến một cách nhanh chóng.
                </p>
              </div>

              <div className="p-6 border rounded-xl hover:shadow transition">
                <h3 className="text-xl font-semibold mb-3">
                  Ký hợp đồng Blockchain
                </h3>
                <p className="text-gray-600">
                  Hợp đồng điện tử được ký và xác thực thông qua blockchain, đảm
                  bảo không thể chỉnh sửa hay giả mạo.
                </p>
              </div>

              <div className="p-6 border rounded-xl hover:shadow transition">
                <h3 className="text-xl font-semibold mb-3">
                  Quản trị & phân tích dữ liệu
                </h3>
                <p className="text-gray-600">
                  Trang quản trị hỗ trợ theo dõi, thống kê và phân tích dữ liệu
                  hợp đồng và người dùng.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="bg-gray-50 py-16">
          <div className="max-w-6xl mx-auto px-6">
            <h2 className="text-3xl font-bold text-center mb-12">
              Lợi ích mang lại
            </h2>

            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="flex gap-4">
                <div className="text-green-600 text-xl">✔</div>
                <p>
                  Minh bạch: Hợp đồng được xác thực và kiểm tra trên blockchain.
                </p>
              </div>
              <div className="flex gap-4">
                <div className="text-green-600 text-xl">✔</div>
                <p>An toàn: Dữ liệu hợp đồng không thể chỉnh sửa sau khi ký.</p>
              </div>
              <div className="flex gap-4">
                <div className="text-green-600 text-xl">✔</div>
                <p>Tiện lợi: Đăng ký và ký hợp đồng hoàn toàn trực tuyến.</p>
              </div>
              <div className="flex gap-4">
                <div className="text-green-600 text-xl">✔</div>
                <p>Dễ quản lý: Theo dõi và phân tích dữ liệu tập trung.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-indigo-600 text-white py-16">
          <div className="max-w-6xl mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold mb-6">
              Sẵn sàng đăng ký dịch vụ?
            </h2>
            <button
              onClick={() => navigate("/packages")}
              className="bg-white text-indigo-600 font-semibold px-8 py-3 rounded-lg shadow hover:bg-gray-100 transition"
            >
              Bắt đầu ngay
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
