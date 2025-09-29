import { Badge } from "@/components/ui/badge";
import type { ActiveTask } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

interface ActiveTasksProps {
  tasks: ActiveTask[];
}

export default function ActiveTasks({ tasks }: ActiveTasksProps) {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "completed":
        return "default";
      case "processing":
        return "secondary";
      case "error":
        return "destructive";
      default:
        return "secondary";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 text-green-400";
      case "processing":
        return "bg-yellow-500/10 text-yellow-400";
      case "error":
        return "bg-red-500/10 text-red-400";
      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h3 className="text-lg font-semibold text-foreground mb-4">Active Tasks</h3>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 font-medium text-muted-foreground">Request ID</th>
              <th className="text-left py-3 px-4 font-medium text-muted-foreground">Episode ID</th>
              <th className="text-left py-3 px-4 font-medium text-muted-foreground">Type</th>
              <th className="text-left py-3 px-4 font-medium text-muted-foreground">Started</th>
              <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-muted-foreground">
                  No active tasks
                </td>
              </tr>
            ) : (
              tasks.map((task) => (
                <tr key={task.id} className="border-b border-border/50" data-testid={`task-${task.id}`}>
                  <td className="py-3 px-4 text-sm text-foreground font-mono">{task.id.slice(0, 8)}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">{task.episodeId}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground capitalize">{task.type}</td>
                  <td className="py-3 px-4 text-sm text-muted-foreground">
                    {formatDistanceToNow(new Date(task.startTime), { addSuffix: true })}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
