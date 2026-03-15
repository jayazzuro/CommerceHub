const badge = (status) => {
  const map = {
    "Đã giao":
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    "Đang xử lý":
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    "Đã hủy": "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  };
  return `px-2 py-1 rounded-full text-xs ${
    map[status] ||
    "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
  }`;
};

export default function OrdersTable({ orders = [] }) {
  return (
    <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 shadow-soft overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Đơn hàng gần đây
        </h4>
        <button className="text-xs px-3 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-base">
          Xem tất cả
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-zinc-500 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-2">Mã</th>
              <th className="py-2">Khách hàng</th>
              <th className="py-2">Tổng</th>
              <th className="py-2">Trạng thái</th>
              <th className="py-2">Thời gian</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr
                key={o.id}
                className="border-b border-zinc-100 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-base"
              >
                <td className="py-2 font-medium text-zinc-900 dark:text-zinc-100">
                  {o.id}
                </td>
                <td className="py-2">{o.customer}</td>
                <td className="py-2">{o.total}</td>
                <td className="py-2">
                  <span className={badge(o.status)}>{o.status}</span>
                </td>
                <td className="py-2">{o.time}</td>
                <td className="py-2">
                  <div className="flex gap-2">
                    <button className="px-2 py-1 rounded-lg bg-brand-50 text-brand-700 dark:bg-zinc-800 dark:text-zinc-300 hover:bg-brand-100 transition-base">
                      Xem
                    </button>
                    <button className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-base">
                      Sửa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
