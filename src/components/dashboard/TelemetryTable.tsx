"use client";

import { useState } from "react";
import useTelemetry from "@/hooks/useTelemetry";

export default function TelemetryTable() {
  const { data, loading, error } = useTelemetry();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterWasteOnly, setFilterWasteOnly] = useState(false);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow p-6 animate-pulse">
        <div className="h-6 w-48 bg-slate-200 rounded mb-4"></div>
        <div className="h-32 bg-slate-100 rounded"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow p-6 text-red-500 font-semibold">
        ⚠️ Không thể kết nối dữ liệu: {error}
      </div>
    );
  }

  // Lọc dữ liệu theo từ khóa tìm kiếm & lọc lãng phí
  const filteredData = data.filter((item) => {
    const matchesSearch =
      item.device.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.room.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWaste = filterWasteOnly ? item.waste === true : true;
    return matchesSearch && matchesWaste;
  });

  return (
    <div className="bg-white rounded-xl shadow p-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold">Latest Telemetry</h2>
          <p className="text-xs text-slate-500">Live streaming telemetry events</p>
        </div>

        {/* Action Bar: Search & Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            placeholder="Search device or room..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-600 transition-all"
          />

          <button
            onClick={() => setFilterWasteOnly(!filterWasteOnly)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              filterWasteOnly
                ? "bg-red-50 text-red-600 border-red-200"
                : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
            }`}
          >
            {filterWasteOnly ? "⚠️ Showing Waste Only" : "Filter Waste"}
          </button>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-600 bg-green-50 px-2.5 py-1 rounded-full border border-green-200">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
            Live
          </span>
        </div>
      </div>

      {/* Table Stream */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b text-slate-500 text-sm">
              <th className="py-3 px-2">Time</th>
              <th className="py-3 px-2">Device</th>
              <th className="py-3 px-2">Power</th>
              <th className="py-3 px-2">Room</th>
              <th className="py-3 px-2">Waste State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400">
                  Không tìm thấy bản ghi nào khớp với điều kiện.
                </td>
              </tr>
            ) : (
              filteredData.map((item, index) => (
                <tr key={item.timestamp || index} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-2 font-mono text-slate-600">{item.timestamp}</td>
                  <td className="py-3.5 px-2 font-medium text-slate-800">{item.device}</td>
                  <td className="py-3.5 px-2 font-semibold">{item.power} W</td>
                  <td className="py-3.5 px-2 text-slate-600">{item.room}</td>
                  <td className="py-3.5 px-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        item.waste
                          ? "bg-red-100 text-red-600"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {item.waste ? "YES" : "NO"}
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