import { Link, useLocation } from "react-router-dom";
import { ShieldCheck, History, Activity } from "lucide-react";

export default function Navbar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav
      data-testid="main-navbar"
      className="sticky top-0 z-50 border-b border-border/40 glass-surface"
    >
      <div className="max-w-screen-2xl mx-auto px-6 md:px-8 flex items-center justify-between h-14">
        <Link
          to="/"
          data-testid="nav-logo"
          className="flex items-center gap-2.5 group"
        >
          <ShieldCheck className="w-5 h-5 text-[#0EA5E9]" />
          <span className="font-bold text-sm tracking-tight text-foreground">
            TRADE<span className="text-[#0EA5E9]">RISK</span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            to="/"
            data-testid="nav-analyze"
            className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-sm transition-colors ${
              isActive("/")
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Analyze
          </Link>
          <Link
            to="/history"
            data-testid="nav-history"
            className={`flex items-center gap-2 px-3 py-1.5 rounded-sm text-sm transition-colors ${
              isActive("/history")
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            History
          </Link>
        </div>
      </div>
    </nav>
  );
}
