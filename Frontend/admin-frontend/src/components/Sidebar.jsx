import { useState } from "react";
import {
  ChartBarIcon,
  CubeIcon,
  UserGroupIcon,
  QueueListIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  BuildingOfficeIcon,
  ClipboardDocumentListIcon,
  ArchiveBoxIcon,
  BanknotesIcon,
  PresentationChartLineIcon,
} from "@heroicons/react/24/outline";
import { useNavigate } from "react-router-dom";

const nav = [
  { label: "Dashboard", icon: ChartBarIcon, path: "/dashboard" },
  { label: "Nhân viên", icon: BuildingOfficeIcon, path: "/dashboard/Staff" },
  { label: "Đơn hàng", icon: QueueListIcon, path: "/dashboard/Order" },
  { label: "Khách hàng", icon: UserGroupIcon, path: "/dashboard/customer" },
  {
    label: "Hàng hóa",
    icon: ClipboardDocumentListIcon,
    path: "/dashboard/product",
  },
  { label: "Thể loại", icon: CubeIcon, path: "/dashboard/category" },
  { label: "Tồn kho", icon: ArchiveBoxIcon, path: "/dashboard/Inventory" },
  { label: "Doanh thu", icon: BanknotesIcon, path: "/dashboard/Revenue" },
  {
    label: "Phân tích",
    icon: PresentationChartLineIcon,
    path: "/dashboard/Analysis",
  },
  { label: "Cài đặt", icon: Cog6ToothIcon },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("adminId");
    navigate("/");
  };

  return (
    <aside
      className={`transition-base border-r border-zinc-200 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/60 backdrop-blur ${
        collapsed ? "w-20" : "w-64"
      } h-screen sticky top-0 flex flex-col`}
    >
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-brand-500" />
          {!collapsed && (
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              StoreAdmin
            </span>
          )}
        </div>
        <button
          className="text-zinc-500 hover:text-brand-600 transition-base"
          onClick={() => setCollapsed((v) => !v)}
          aria-label="Toggle sidebar"
        >
          {collapsed ? "⟩" : "⟨"}
        </button>
      </div>

      <nav className="px-2 flex-1">
        {nav.map((item) => (
          <button
            key={item.label}
            onClick={() => navigate(item.path)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-base
              ${
                item.active
                  ? "bg-brand-50 dark:bg-zinc-800 text-brand-700 dark:text-zinc-100"
                  : "text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              }
            `}
          >
            <item.icon className="h-5 w-5" />
            {!collapsed && <span className="text-sm">{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* Nút đăng xuất */}
      <div className="p-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-base text-zinc-700 dark:text-zinc-300 hover:bg-red-50 dark:hover:bg-red-900/30 hover:text-red-600"
        >
          <ArrowRightOnRectangleIcon className="h-5 w-5" />
          {!collapsed && <span className="text-sm">Đăng xuất</span>}
        </button>
      </div>

      <div className="p-4 text-xs text-zinc-500 dark:text-zinc-400">
        {!collapsed && <p>© 2025 Your Brand</p>}
      </div>
    </aside>
  );
}
