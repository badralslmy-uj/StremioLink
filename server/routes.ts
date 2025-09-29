import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAddonSchema, insertSettingsSchema, type StreamResponse, type SubtitleResponse } from "@shared/schema";
import axios from "axios";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Proxy endpoints for Stremio addons
  app.get("/api/streams/:id", async (req, res) => {
    const { id } = req.params;
    
    try {
      // Create request record
      const request = await storage.createRequest({
        episodeId: id,
        type: "streams",
        status: "processing",
      });

      // Get active addons
      const addons = await storage.getAddons();
      const activeAddons = addons.filter(addon => addon.status === "active");

      const streams: any[] = [];
      
      // Query each addon for streams
      for (const addon of activeAddons) {
        try {
          // Extract addon base URL from manifest URL
          const baseUrl = addon.url.replace("/manifest.json", "");
          const streamUrl = `${baseUrl}/stream/movie/${id}.json`;
          
          const response = await axios.get(streamUrl, { timeout: 30000 });
          
          if (response.data && response.data.streams) {
            response.data.streams.forEach((stream: any) => {
              streams.push({
                title: stream.title || "Unknown Quality",
                url: stream.url,
                quality: stream.name || "Unknown",
                size: stream.size || "Unknown",
                addon: addon.name,
              });
            });
          }
        } catch (error) {
          console.error(`Error fetching from addon ${addon.name}:`, error);
        }
      }

      const streamResponse: StreamResponse = {
        success: true,
        streams,
        meta: {
          episodeId: id,
          timestamp: new Date().toISOString(),
        },
      };

      // Update request as completed
      await storage.updateRequest(request.id, {
        status: "completed",
        endTime: new Date(),
        responseData: streamResponse,
      });

      res.json(streamResponse);
    } catch (error) {
      console.error("Error fetching streams:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch streams",
        streams: [],
        meta: {
          episodeId: id,
          timestamp: new Date().toISOString(),
        },
      });
    }
  });

  app.get("/api/subtitles/:id", async (req, res) => {
    const { id } = req.params;
    
    try {
      // Create request record
      const request = await storage.createRequest({
        episodeId: id,
        type: "subtitles",
        status: "processing",
      });

      // Get active addons
      const addons = await storage.getAddons();
      const activeAddons = addons.filter(addon => addon.status === "active");

      const subtitles: any[] = [];
      
      // Query each addon for subtitles
      for (const addon of activeAddons) {
        try {
          // Extract addon base URL from manifest URL
          const baseUrl = addon.url.replace("/manifest.json", "");
          const subtitleUrl = `${baseUrl}/subtitles/movie/${id}.json`;
          
          const response = await axios.get(subtitleUrl, { timeout: 30000 });
          
          if (response.data && response.data.subtitles) {
            response.data.subtitles.forEach((subtitle: any) => {
              subtitles.push({
                language: subtitle.lang || subtitle.language,
                label: subtitle.label || subtitle.language,
                url: subtitle.url,
              });
            });
          }
        } catch (error) {
          console.error(`Error fetching subtitles from addon ${addon.name}:`, error);
        }
      }

      const subtitleResponse: SubtitleResponse = {
        success: true,
        subtitles,
        meta: {
          episodeId: id,
          timestamp: new Date().toISOString(),
        },
      };

      // Update request as completed
      await storage.updateRequest(request.id, {
        status: "completed",
        endTime: new Date(),
        responseData: subtitleResponse,
      });

      res.json(subtitleResponse);
    } catch (error) {
      console.error("Error fetching subtitles:", error);
      res.status(500).json({
        success: false,
        error: "Failed to fetch subtitles",
        subtitles: [],
        meta: {
          episodeId: id,
          timestamp: new Date().toISOString(),
        },
      });
    }
  });

  // Dashboard API endpoints
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      console.error("Error getting system stats:", error);
      res.status(500).json({ error: "Failed to get system stats" });
    }
  });

  app.get("/api/active-requests", async (req, res) => {
    try {
      const activeRequests = await storage.getActiveRequests();
      res.json(activeRequests);
    } catch (error) {
      console.error("Error getting active requests:", error);
      res.status(500).json({ error: "Failed to get active requests" });
    }
  });

  // Addons management
  app.get("/api/addons", async (req, res) => {
    try {
      const addons = await storage.getAddons();
      res.json(addons);
    } catch (error) {
      console.error("Error getting addons:", error);
      res.status(500).json({ error: "Failed to get addons" });
    }
  });

  app.post("/api/addons", async (req, res) => {
    try {
      const validatedData = insertAddonSchema.parse(req.body);
      
      // Test the manifest URL
      try {
        await axios.get(validatedData.url, { timeout: 10000 });
      } catch (error) {
        return res.status(400).json({ error: "Invalid manifest URL or addon is not accessible" });
      }

      const addon = await storage.createAddon(validatedData);
      res.status(201).json(addon);
    } catch (error) {
      console.error("Error creating addon:", error);
      res.status(400).json({ error: "Failed to create addon" });
    }
  });

  app.put("/api/addons/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = insertAddonSchema.partial().parse(req.body);
      
      const addon = await storage.updateAddon(id, updates);
      if (!addon) {
        return res.status(404).json({ error: "Addon not found" });
      }
      
      res.json(addon);
    } catch (error) {
      console.error("Error updating addon:", error);
      res.status(400).json({ error: "Failed to update addon" });
    }
  });

  app.delete("/api/addons/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteAddon(id);
      
      if (!success) {
        return res.status(404).json({ error: "Addon not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting addon:", error);
      res.status(500).json({ error: "Failed to delete addon" });
    }
  });

  // Settings management
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error getting settings:", error);
      res.status(500).json({ error: "Failed to get settings" });
    }
  });

  app.put("/api/settings", async (req, res) => {
    try {
      const updates = insertSettingsSchema.partial().parse(req.body);
      const settings = await storage.updateSettings(updates);
      res.json(settings);
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(400).json({ error: "Failed to update settings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
