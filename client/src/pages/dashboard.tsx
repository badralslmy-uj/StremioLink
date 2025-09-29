import { useQuery } from "@tanstack/react-query";
import StatsCard from "@/components/dashboard/stats-card";
import SystemResources from "@/components/dashboard/system-resources";
import ActiveTasks from "@/components/dashboard/active-tasks";
import { Globe, Clock, Loader, Server } from "lucide-react";
import type { SystemStats, ActiveTask } from "@/lib/types";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<SystemStats>({
    queryKey: ["/api/stats"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const { data: activeTasks = [], isLoading: tasksLoading } = useQuery<ActiveTask[]>({
    queryKey: ["/api/active-requests"],
    refetchInterval: 2000, // Refresh every 2 seconds
  });

  if (statsLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="p-8">
        <div className="text-center">
          <p className="text-destructive">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Dashboard</h2>
        <p className="text-muted-foreground">Monitor your Stremio proxy server performance and activity</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Requests"
          value={stats.totalRequests.toLocaleString()}
          change={{
            value: "+12.3%",
            label: "from last hour",
            positive: true,
          }}
          icon={Globe}
        />
        
        <StatsCard
          title="Avg Response Time"
          value={`${stats.avgResponseTime}ms`}
          change={{
            value: "-5.2%",
            label: "improved",
            positive: true,
          }}
          icon={Clock}
          iconColor="text-green-400"
        />
        
        <StatsCard
          title="Active Requests"
          value={stats.activeRequests}
          change={{
            value: "Real-time",
            label: "monitoring",
          }}
          icon={Loader}
          iconColor="text-yellow-400"
        />
        
        <StatsCard
          title="Uptime"
          value={stats.uptime}
          change={{
            value: "99.9%",
            label: "availability",
            positive: true,
          }}
          icon={Server}
          iconColor="text-green-400"
        />
      </div>

      {/* Charts and System Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Request Timeline Chart */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Request Timeline</h3>
          <div className="h-64 bg-muted/20 rounded-md flex items-center justify-center">
            <p className="text-muted-foreground">Chart: Requests per minute over time</p>
          </div>
        </div>

        {/* System Resources */}
        <SystemResources stats={stats} />
      </div>

      {/* Active Tasks */}
      <ActiveTasks tasks={activeTasks} />
    </div>
  );
}
