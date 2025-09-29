import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSettingsSchema, type Settings } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Loader } from "lucide-react";
import type { z } from "zod";

type SettingsFormData = z.infer<typeof insertSettingsSchema>;

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [corsMode, setCorsMode] = useState<"all" | "custom">("custom");

  const { data: settings, isLoading } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const form = useForm<SettingsFormData>({
    resolver: zodResolver(insertSettingsSchema),
    values: settings ? {
      corsMode: settings.corsMode,
      allowedOrigins: settings.allowedOrigins || [],
      serverPort: settings.serverPort,
      requestTimeout: settings.requestTimeout,
      maxConcurrentRequests: settings.maxConcurrentRequests,
    } : undefined,
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<SettingsFormData>) => {
      const response = await apiRequest("PUT", "/api/settings", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Success",
        description: "Settings updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update settings",
        variant: "destructive",
      });
    },
  });

  const onSubmitCors = (data: SettingsFormData) => {
    const corsData = {
      corsMode: data.corsMode,
      allowedOrigins: data.corsMode === "all" ? ["*"] : data.allowedOrigins,
    };
    updateMutation.mutate(corsData);
  };

  const onSubmitServer = (data: SettingsFormData) => {
    const serverData = {
      serverPort: data.serverPort,
      requestTimeout: data.requestTimeout,
      maxConcurrentRequests: data.maxConcurrentRequests,
    };
    updateMutation.mutate(serverData);
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Settings</h2>
        <p className="text-muted-foreground">Configure your proxy server settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* CORS Settings */}
        <Card>
          <CardHeader>
            <CardTitle>CORS Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmitCors)} className="space-y-4">
              <div>
                <Label className="text-base font-medium">Allowed Origins</Label>
                <RadioGroup
                  value={form.watch("corsMode")}
                  onValueChange={(value: "all" | "custom") => {
                    form.setValue("corsMode", value);
                    setCorsMode(value);
                  }}
                  className="mt-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="all" id="cors-all" data-testid="radio-cors-all" />
                    <Label htmlFor="cors-all">Allow all origins (*)</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="custom" id="cors-custom" data-testid="radio-cors-custom" />
                    <Label htmlFor="cors-custom">Custom domains</Label>
                  </div>
                </RadioGroup>
              </div>

              {form.watch("corsMode") === "custom" && (
                <div>
                  <Label htmlFor="allowedOrigins">Domain List</Label>
                  <Textarea
                    id="allowedOrigins"
                    rows={4}
                    placeholder="https://localhost:3000&#10;https://myapp.vercel.app&#10;https://example.com"
                    value={form.watch("allowedOrigins")?.join("\n") || ""}
                    onChange={(e) => {
                      const domains = e.target.value.split("\n").filter(d => d.trim());
                      form.setValue("allowedOrigins", domains);
                    }}
                    data-testid="textarea-allowed-origins"
                  />
                </div>
              )}

              <Button 
                type="submit" 
                disabled={updateMutation.isPending}
                data-testid="button-save-cors"
              >
                {updateMutation.isPending ? "Saving..." : "Save CORS Settings"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Server Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Server Configuration</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSubmitServer)} className="space-y-4">
              <div>
                <Label htmlFor="serverPort">Server Port</Label>
                <Input
                  id="serverPort"
                  type="number"
                  {...form.register("serverPort", { valueAsNumber: true })}
                  data-testid="input-server-port"
                />
                {form.formState.errors.serverPort && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.serverPort.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="requestTimeout">Request Timeout (ms)</Label>
                <Input
                  id="requestTimeout"
                  type="number"
                  {...form.register("requestTimeout", { valueAsNumber: true })}
                  data-testid="input-request-timeout"
                />
                {form.formState.errors.requestTimeout && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.requestTimeout.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="maxConcurrentRequests">Max Concurrent Requests</Label>
                <Input
                  id="maxConcurrentRequests"
                  type="number"
                  {...form.register("maxConcurrentRequests", { valueAsNumber: true })}
                  data-testid="input-max-concurrent"
                />
                {form.formState.errors.maxConcurrentRequests && (
                  <p className="text-sm text-destructive mt-1">{form.formState.errors.maxConcurrentRequests.message}</p>
                )}
              </div>

              <Button 
                type="submit" 
                disabled={updateMutation.isPending}
                data-testid="button-save-server"
              >
                {updateMutation.isPending ? "Saving..." : "Save Server Settings"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
