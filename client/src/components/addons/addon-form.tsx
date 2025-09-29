import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAddonSchema, type Addon } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { z } from "zod";

type AddonFormData = z.infer<typeof insertAddonSchema>;

interface AddonFormProps {
  isOpen: boolean;
  onClose: () => void;
  addon?: Addon;
}

export default function AddonForm({ isOpen, onClose, addon }: AddonFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!addon;

  const form = useForm<AddonFormData>({
    resolver: zodResolver(insertAddonSchema),
    defaultValues: {
      name: addon?.name || "",
      url: addon?.url || "",
      status: addon?.status || "active",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: AddonFormData) => {
      const response = await apiRequest("POST", "/api/addons", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/addons"] });
      toast({
        title: "Success",
        description: "Addon created successfully",
      });
      onClose();
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create addon",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: AddonFormData) => {
      const response = await apiRequest("PUT", `/api/addons/${addon!.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/addons"] });
      toast({
        title: "Success",
        description: "Addon updated successfully",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update addon",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AddonFormData) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Addon" : "Add New Addon"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <Label htmlFor="name">Addon Name</Label>
            <Input
              id="name"
              placeholder="e.g., Torrentio"
              {...form.register("name")}
              data-testid="input-addon-name"
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>
            )}
          </div>
          
          <div>
            <Label htmlFor="url">Manifest URL</Label>
            <Input
              id="url"
              type="url"
              placeholder="https://example.com/manifest.json"
              {...form.register("url")}
              data-testid="input-addon-url"
            />
            {form.formState.errors.url && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.url.message}</p>
            )}
          </div>

          <div className="flex justify-end space-x-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid="button-submit"
            >
              {createMutation.isPending || updateMutation.isPending 
                ? "Saving..." 
                : isEditing ? "Update Addon" : "Add Addon"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
