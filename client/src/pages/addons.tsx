import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import AddonForm from "@/components/addons/addon-form";
import { Plus, Edit, Trash2, Loader } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Addon } from "@shared/schema";

export default function Addons() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAddon, setEditingAddon] = useState<Addon | undefined>();
  const [deletingAddon, setDeletingAddon] = useState<Addon | undefined>();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: addons = [], isLoading } = useQuery<Addon[]>({
    queryKey: ["/api/addons"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/addons/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/addons"] });
      toast({
        title: "Success",
        description: "Addon deleted successfully",
      });
      setDeletingAddon(undefined);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete addon",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500";
      case "error":
        return "bg-red-500";
      case "disabled":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-400";
      case "error":
        return "bg-red-500/10 text-red-400";
      case "disabled":
        return "bg-gray-500/10 text-gray-400";
      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading addons...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">Addons Manager</h2>
          <p className="text-muted-foreground">Manage your Stremio addons configuration</p>
        </div>
        <Button 
          onClick={() => setIsFormOpen(true)}
          className="flex items-center space-x-2"
          data-testid="button-add-addon"
        >
          <Plus className="w-4 h-4" />
          <span>Add Addon</span>
        </Button>
      </div>

      {/* Addons List */}
      <Card>
        <CardHeader>
          <CardTitle>Configured Addons</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {addons.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No addons configured</p>
              <Button
                onClick={() => setIsFormOpen(true)}
                variant="outline"
                className="mt-4"
                data-testid="button-add-first-addon"
              >
                Add your first addon
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {addons.map((addon) => (
                <div key={addon.id} className="px-6 py-4 flex items-center justify-between" data-testid={`addon-${addon.id}`}>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(addon.status)}`}></div>
                      <div>
                        <h4 className="font-medium text-foreground">{addon.name}</h4>
                        <p className="text-sm text-muted-foreground">{addon.url}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(addon.status)}`}>
                      {addon.status}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setEditingAddon(addon);
                        setIsFormOpen(true);
                      }}
                      data-testid={`button-edit-${addon.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeletingAddon(addon)}
                      data-testid={`button-delete-${addon.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Addon Form */}
      <AddonForm
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingAddon(undefined);
        }}
        addon={editingAddon}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingAddon} onOpenChange={() => setDeletingAddon(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Addon</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingAddon?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingAddon && deleteMutation.mutate(deletingAddon.id)}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
