import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: {
    value: string;
    label: string;
    positive?: boolean;
  };
  icon: LucideIcon;
  iconColor?: string;
}

export default function StatsCard({ title, value, change, icon: Icon, iconColor = "text-primary" }: StatsCardProps) {
  return (
    <div className="bg-card border border-border rounded-lg p-6" data-testid={`stats-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
        </div>
        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
          <Icon className={cn("w-5 h-5", iconColor)} />
        </div>
      </div>
      {change && (
        <div className="mt-4 flex items-center text-sm">
          <span className={change.positive !== false ? "text-green-400" : "text-red-400"}>
            {change.value}
          </span>
          <span className="text-muted-foreground ml-2">{change.label}</span>
        </div>
      )}
    </div>
  );
}
