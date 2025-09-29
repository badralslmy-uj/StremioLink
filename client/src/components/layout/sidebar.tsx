import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Server, BarChart3, Settings, Book, Puzzle } from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
  { name: "Documentation", href: "/documentation", icon: Book },
  { name: "Addons Manager", href: "/addons", icon: Puzzle },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-card border-r border-border flex flex-col">
      {/* Logo and Title */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Server className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Stremio Proxy</h1>
            <p className="text-xs text-muted-foreground">Server Dashboard</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href || (item.href === "/" && location === "/dashboard");
            const Icon = item.icon;
            
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center px-3 py-2 rounded-md transition-colors w-full",
                    isActive
                      ? "bg-primary text-primary-foreground font-medium"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                  data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Server Status */}
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 status-online rounded-full"></div>
          <div>
            <p className="text-sm font-medium text-foreground">Server Online</p>
            <p className="text-xs text-muted-foreground">Port 5000</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
