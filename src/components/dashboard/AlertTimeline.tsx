"use client";

import { useEffect, useState } from "react";
import { getAlerts } from "@/lib/api";

export default function AlertTimeline() {
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    getAlerts()
      .then((data) => setAlerts(data))
      .catch((err) => console.error("Alerts error:", err));
  }, []);

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <h2 className="text-xl font-bold mb-6">Alert Timeline</h2>
      <div className="space-y-5">
        {alerts.length === 0 ? (
          <p className="text-slate-400">Không có cảnh báo nào gần đây.</p>
        ) : (
          alerts.map((alert, index) => (
            <div key={index} className="flex gap-4 items-start">
              <div className="w-3 h-3 rounded-full bg-red-500 mt-1.5 shrink-0" />
              <div>
                <p className="font-semibold text-slate-800">{alert.time}</p>
                <p className="text-slate-600 text-sm">{alert.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}