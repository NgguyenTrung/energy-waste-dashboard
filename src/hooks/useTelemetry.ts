"use client";

import { useEffect, useState } from "react";
import { getTelemetry } from "../lib/api";

export interface TelemetryItem {
  timestamp: string;
  device: string;
  power: number;
  room: string;
  waste: boolean;
}

export default function useTelemetry() {
  const [data, setData] = useState<TelemetryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const result = await getTelemetry();
      setData(result);
      setError(null);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
  }, []);

  return { data, loading, error, refetch: load };
}