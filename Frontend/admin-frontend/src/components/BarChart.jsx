export default function BarChart({ items = [] }) {
  // items: [{label, value}] value 0..100
  const barWidth = 16;
  const gap = 10;
  return (
    <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 shadow-soft">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Nguồn đơn hàng
        </h4>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">%</span>
      </div>
      <svg viewBox="0 0 200 100" className="w-full h-40">
        {items.map((item, i) => {
          const x = i * (barWidth + gap) + 10;
          const height = item.value;
          return (
            <g key={item.label}>
              <rect
                x={x}
                y={100 - height}
                width={barWidth}
                height={height}
                rx="3"
                fill="#8ab8ff"
              />
              <text
                x={x + barWidth / 2}
                y={95}
                textAnchor="middle"
                fontSize="4"
                fill="#6b7280"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
