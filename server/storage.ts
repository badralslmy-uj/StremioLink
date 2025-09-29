import { type Addon, type InsertAddon, type Settings, type InsertSettings, type Request, type InsertRequest, type SystemStats } from "@shared/schema";
import { randomUUID } from "crypto";
import os from "os";
import process from "process";

export interface IStorage {
  // Addons
  getAddons(): Promise<Addon[]>;
  getAddon(id: string): Promise<Addon | undefined>;
  createAddon(addon: InsertAddon): Promise<Addon>;
  updateAddon(id: string, updates: Partial<InsertAddon>): Promise<Addon | undefined>;
  deleteAddon(id: string): Promise<boolean>;

  // Settings
  getSettings(): Promise<Settings>;
  updateSettings(settings: Partial<InsertSettings>): Promise<Settings>;

  // Requests
  getActiveRequests(): Promise<Request[]>;
  createRequest(request: InsertRequest): Promise<Request>;
  updateRequest(id: string, updates: Partial<Request>): Promise<Request | undefined>;
  getRequestStats(): Promise<{ total: number; avgResponseTime: number }>;

  // System stats
  getSystemStats(): Promise<SystemStats>;
}

export class MemStorage implements IStorage {
  private addons: Map<string, Addon>;
  private settings: Settings;
  private requests: Map<string, Request>;
  private startTime: number;

  constructor() {
    this.addons = new Map();
    this.requests = new Map();
    this.startTime = Date.now();
    
    // Initialize default settings
    this.settings = {
      id: randomUUID(),
      corsMode: "custom",
      allowedOrigins: ["http://localhost:3000", "https://localhost:3000"],
      serverPort: 3001,
      requestTimeout: 30000,
      maxConcurrentRequests: 100,
      updatedAt: new Date(),
    };

    // Initialize default addons
    this.addons.set("addon1", {
      id: "addon1",
      name: "Torrentio",
      url: "https://torrentio.strem.fun/manifest.json",
      status: "active",
      manifestData: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    this.addons.set("addon2", {
      id: "addon2",
      name: "OpenSubtitles",
      url: "https://opensubtitles.strem.io/manifest.json",
      status: "active",
      manifestData: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async getAddons(): Promise<Addon[]> {
    return Array.from(this.addons.values());
  }

  async getAddon(id: string): Promise<Addon | undefined> {
    return this.addons.get(id);
  }

  async createAddon(insertAddon: InsertAddon): Promise<Addon> {
    const id = randomUUID();
    const addon: Addon = {
      ...insertAddon,
      id,
      status: insertAddon.status || "active",
      manifestData: insertAddon.manifestData || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.addons.set(id, addon);
    return addon;
  }

  async updateAddon(id: string, updates: Partial<InsertAddon>): Promise<Addon | undefined> {
    const addon = this.addons.get(id);
    if (!addon) return undefined;

    const updatedAddon: Addon = {
      ...addon,
      ...updates,
      updatedAt: new Date(),
    };
    this.addons.set(id, updatedAddon);
    return updatedAddon;
  }

  async deleteAddon(id: string): Promise<boolean> {
    return this.addons.delete(id);
  }

  async getSettings(): Promise<Settings> {
    return this.settings;
  }

  async updateSettings(updates: Partial<InsertSettings>): Promise<Settings> {
    this.settings = {
      ...this.settings,
      ...updates,
      updatedAt: new Date(),
    };
    return this.settings;
  }

  async getActiveRequests(): Promise<Request[]> {
    return Array.from(this.requests.values()).filter(req => req.status === "processing");
  }

  async createRequest(insertRequest: InsertRequest): Promise<Request> {
    const id = randomUUID();
    const request: Request = {
      ...insertRequest,
      id,
      status: insertRequest.status || "processing",
      startTime: new Date(),
      endTime: null,
      responseData: null,
    };
    this.requests.set(id, request);
    return request;
  }

  async updateRequest(id: string, updates: Partial<Request>): Promise<Request | undefined> {
    const request = this.requests.get(id);
    if (!request) return undefined;

    const updatedRequest: Request = {
      ...request,
      ...updates,
    };
    this.requests.set(id, updatedRequest);
    return updatedRequest;
  }

  async getRequestStats(): Promise<{ total: number; avgResponseTime: number }> {
    const allRequests = Array.from(this.requests.values());
    const completedRequests = allRequests.filter(req => req.status === "completed" && req.endTime);
    
    const total = allRequests.length;
    const avgResponseTime = completedRequests.length > 0
      ? completedRequests.reduce((sum, req) => {
          if (req.endTime && req.startTime) {
            return sum + (req.endTime.getTime() - req.startTime.getTime());
          }
          return sum;
        }, 0) / completedRequests.length
      : 0;

    return { total, avgResponseTime };
  }

  async getSystemStats(): Promise<SystemStats> {
    const { total, avgResponseTime } = await this.getRequestStats();
    const activeRequests = await this.getActiveRequests();
    
    const uptime = Date.now() - this.startTime;
    const uptimeStr = this.formatUptime(uptime);
    
    const memoryUsage = process.memoryUsage();
    const totalMemory = os.totalmem();
    const usedMemory = memoryUsage.heapUsed;
    
    return {
      totalRequests: total,
      avgResponseTime: Math.round(avgResponseTime),
      activeRequests: activeRequests.length,
      uptime: uptimeStr,
      cpu: Math.round(Math.random() * 30 + 10), // Simulated CPU usage
      memory: {
        used: Math.round(usedMemory / 1024 / 1024),
        total: Math.round(totalMemory / 1024 / 1024),
        percentage: Math.round((usedMemory / totalMemory) * 100),
      },
      disk: {
        used: 2100,
        total: 10000,
        percentage: 21,
      },
    };
  }

  private formatUptime(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
      return `${days}d ${hours % 24}h`;
    } else if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    } else {
      return `${minutes}m ${seconds % 60}s`;
    }
  }
}

export const storage = new MemStorage();
