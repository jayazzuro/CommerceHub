export default function AreaChart({ data = [] }) {
  // data: [{x: 0..100, y: 0..100}]
  const path = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${d.x} ${100 - d.y}`)
    .join(" ");
  const gradientId = "grad1";

  return (
    <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 shadow-soft">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Doanh thu tuần
        </h4>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">VNĐ</span>
      </div>
      <svg viewBox="0 0 100 100" className="w-full h-40">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2f76ff" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#2f76ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={path} fill="none" stroke="#2f76ff" strokeWidth="1.5" />
        <path d={`${path} L 100 100 L 0 100 Z`} fill={`url(#${gradientId})`} />
      </svg>
    </div>
  );
}
