interface TopBarProps {
  onSelectHome: () => void;
  onOpenArcade: () => void;
  onOpenStudio: () => void;
  onOpenScrapbook: () => void;
  onShuffleSpark: () => void;
}

export function TopBar({
  onSelectHome,
  onOpenArcade,
  onOpenStudio,
  onOpenScrapbook,
  onShuffleSpark,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#daily-spark"
          onClick={(e) => {
            e.preventDefault();
            onSelectHome();
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-blue-600 rounded"
        >
          Paperbloom Studio
        </a>

        <nav
          aria-label="Primary studio sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#daily-spark"
            onClick={(e) => {
              e.preventDefault();
              onSelectHome();
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Daily Spark
          </a>
          <a
            href="#games-arcade"
            onClick={(e) => {
              e.preventDefault();
              onOpenArcade();
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Games Arcade
          </a>
          <a
            href="#sketch-studio"
            onClick={(e) => {
              e.preventDefault();
              onOpenStudio();
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Creative Studio
          </a>
          <a
            href="#scrapbook-shelf"
            onClick={(e) => {
              e.preventDefault();
              onOpenScrapbook();
            }}
            className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            My Scrapbook
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onShuffleSpark}
            className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            New Daily Spark
          </button>
        </div>
      </div>
    </header>
  );
}
