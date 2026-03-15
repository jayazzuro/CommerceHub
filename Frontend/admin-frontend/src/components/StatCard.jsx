export default function StatCard({
  label,
  value,
  delta,
  icon,
  accent = "brand",
}) {
  return (
    <div className="group rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-4 shadow-soft hover:shadow-lg transition-base">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
          <h3 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-1">
            {value}
          </h3>
          <p
            className={`mt-2 text-xs ${
              delta.startsWith("+") ? "text-emerald-600" : "text-red-600"
            }`}
          >
            {delta} so với tuần trước
          </p>
        </div>
        <div
          className={`h-12 w-12 rounded-xl bg-${accent}-100 text-${accent}-700 dark:bg-${accent}-900/40 dark:text-${accent}-300 flex items-center justify-center`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
