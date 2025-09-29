import { Progress } from "@/components/ui/progress";
import type { SystemStats } from "@/lib/types";

interface SystemResourcesProps {
  stats: SystemStats;
}

export default function SystemResources({ stats }: SystemResourcesProps) {
  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">System Resources</h3>
      <div className="space-y-4">
        {/* CPU Usage */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-foreground">CPU Usage</span>
            <span className="text-sm text-muted-foreground" data-testid="cpu-usage">
              {stats.cpu}%
            </span>
          </div>
          <Progress value={stats.cpu} className="h-2" />
        </div>

        {/* Memory Usage */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-foreground">Memory Usage</span>
            <span className="text-sm text-muted-foreground" data-testid="memory-usage">
              {stats.memory.used}MB / {stats.memory.total}MB
            </span>
          </div>
          <Progress value={stats.memory.percentage} className="h-2" />
        </div>

        {/* Disk Usage */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-foreground">Disk Usage</span>
            <span className="text-sm text-muted-foreground" data-testid="disk-usage">
              {stats.disk.used}MB / {stats.disk.total}MB
            </span>
          </div>
          <Progress value={stats.disk.percentage} className="h-2" />
        </div>
      </div>
    </div>
  );
}
