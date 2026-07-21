export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 flex max-w-7xl flex-col justify-between gap-8 border-t border-emerald-deep/10 px-4 pt-8 pb-12 text-xs opacity-60 md:flex-row md:items-start md:px-8">
      <div className="max-w-xs">
        <p className="mb-2 font-bold uppercase tracking-widest">AgriTech Precision</p>
        <p>
          Developed for agricultural researchers and industrial herd managers.
          Vision models updated regularly via automated pipelines.
        </p>
      </div>
      <div className="flex gap-12 font-bold uppercase tracking-widest">
        <div className="flex flex-col gap-2">
          <span className="mb-1 text-gold">Research</span>
          <a href="#">Methodology</a>
          <a href="#">Papers</a>
        </div>
        <div className="flex flex-col gap-2">
          <span className="mb-1 text-gold">Systems</span>
          <a href="#">API</a>
          <a href="#">SDK</a>
        </div>
      </div>
    </footer>
  );
}
