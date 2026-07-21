import { Link } from "@tanstack/react-router";

const links = [
  { to: "/classify", label: "Classifier" },
  { to: "/dataset", label: "Dataset" },
  { to: "/performance", label: "Performance" },
  { to: "/dashboard", label: "Dashboard" },
] as const;

export function SiteNav() {
  return (
    <nav className="mx-auto flex max-w-7xl items-center justify-between border-b border-emerald-deep/10 px-4 py-4 md:px-8">
      <Link to="/" className="flex items-center gap-2">
        <div className="grid size-8 shrink-0 place-items-center rounded-sm bg-emerald-deep font-display text-xl text-gold">
          L
        </div>
        <span className="text-sm font-semibold uppercase tracking-tight">
          Livestock Vision <span className="text-gold">AI</span>
        </span>
      </Link>
      <div className="hidden gap-8 text-[11px] font-bold uppercase tracking-widest md:flex">
        {links.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="text-emerald-deep transition-colors hover:text-gold"
            activeProps={{ className: "text-gold border-b border-gold" }}
          >
            {l.label}
          </Link>
        ))}
      </div>
      <Link
        to="/classify"
        className="rounded-sm bg-emerald-deep px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-cream transition-colors hover:bg-emerald-mid md:hidden"
      >
        Scan
      </Link>
    </nav>
  );
}
