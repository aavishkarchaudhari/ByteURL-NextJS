import { siteConfig } from "@/config/site";
import { apiFetch } from "@/lib/api/client";

const IS_MOCK = siteConfig.api.mode === "mock";

export const analyticsService = {
  async getTotals(linkId) {
    if (IS_MOCK) {
      return {
        linkId,
        totalClicks: 0,
        firstClickAt: null,
        lastClickAt: null,
      };
    }
    return apiFetch(
      `/api/v1/links/${encodeURIComponent(linkId)}/analytics/totals`,
      { method: "GET", auth: true }
    );
  },

  async getHistory(linkId, { from, to } = {}) {
    if (IS_MOCK) {
      return { linkId, from: null, to: null, days: [] };
    }
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const suffix = params.size ? `?${params.toString()}` : "";
    return apiFetch(
      `/api/v1/links/${encodeURIComponent(linkId)}/analytics/history${suffix}`,
      { method: "GET", auth: true }
    );
  },

  async getRecent(linkId, limit = 20) {
    if (IS_MOCK) {
      return { linkId, clicks: [] };
    }
    const safeLimit = Math.min(100, Math.max(1, Number(limit) || 20));
    return apiFetch(
      `/api/v1/links/${encodeURIComponent(linkId)}/analytics/recent?limit=${safeLimit}`,
      { method: "GET", auth: true }
    );
  },
};
