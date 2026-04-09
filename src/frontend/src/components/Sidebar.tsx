import { cn } from "@/lib/utils";
import {
  BarChart2,
  BookOpen,
  BrainCircuit,
  ChevronLeft,
  ChevronRight,
  Cpu,
  LayoutDashboard,
  Newspaper,
  Settings,
  TrendingUp,
} from "lucide-react";
import { NavLink } from "react-router-dom";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  { path: "/", label: "仪表盘", icon: LayoutDashboard, exact: true },
  { path: "/coins", label: "币种分析", icon: TrendingUp },
  { path: "/signals", label: "AI信号中心", icon: BrainCircuit },
  { path: "/news", label: "新闻解读", icon: Newspaper },
  { path: "/review", label: "每日复盘", icon: BarChart2 },
  { path: "/strategy", label: "策略库", icon: BookOpen },
  { path: "/admin", label: "后台管理", icon: Settings },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col bg-sidebar border-r border-sidebar-border transition-all duration-200 shrink-0 relative",
        collapsed ? "w-14" : "w-[220px]",
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex items-center gap-2.5 px-3 py-4 border-b border-sidebar-border",
          collapsed && "justify-center px-0",
        )}
      >
        <div className="flex items-center justify-center w-8 h-8 rounded bg-primary/20 shrink-0">
          <Cpu className="w-4 h-4 text-info" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <span className="font-display font-semibold text-sm text-sidebar-foreground tracking-tight block truncate">
              CryptoSight
            </span>
            <span className="text-[10px] text-muted-foreground font-mono tracking-widest uppercase">
              AI
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
        <ul className="space-y-0.5 px-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.exact}
                data-ocid={`nav-${item.path.replace("/", "") || "dashboard"}`}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-smooth",
                    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    collapsed && "justify-center px-0 w-10 mx-auto",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-primary font-medium"
                      : "text-muted-foreground",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn(
                        "w-4 h-4 shrink-0",
                        isActive ? "text-info" : "text-muted-foreground",
                      )}
                    />
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-sidebar-border p-2">
        <button
          type="button"
          onClick={onToggle}
          data-ocid="sidebar-toggle"
          aria-label={collapsed ? "展开侧边栏" : "收起侧边栏"}
          className={cn(
            "flex items-center justify-center w-full h-8 rounded-md text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent transition-smooth",
            collapsed ? "w-10 mx-auto" : "",
          )}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <div className="flex items-center gap-2 w-full px-1.5">
              <ChevronLeft className="w-4 h-4 shrink-0" />
              <span className="text-xs">收起</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
