import useDarkMode from "../hooks/useDarkMode";

export default function Topbar() {
  const { isDark, setIsDark } = useDarkMode();

  return (
    <header className="sticky top-0 z-40 bg-white/70 dark:bg-zinc-900/60 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
      <div className="px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Dashboard
          </h1>
          <span className="text-xs px-2 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
            v1.0
          </span>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="search"
            placeholder="Tìm kiếm..."
            className="w-56 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-400 transition-base"
          />
          <button
            onClick={() => setIsDark(!isDark)}
            className="rounded-lg px-3 py-2 text-sm bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-base"
          >
            {isDark ? "Light" : "Dark"}
          </button>
          <img
            src="https://avatars.githubusercontent.com/u/9919?s=200&v=4"
            alt="user"
            className="h-8 w-8 rounded-full ring-1 ring-zinc-200 dark:ring-zinc-700"
          />
        </div>
      </div>
    </header>
  );
}
