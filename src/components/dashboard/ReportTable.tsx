"use client";

import { useEffect, useState } from "react";
import { getReports } from "@/lib/api";

export default function ReportTable() {
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    getReports()
      .then((data) => setReports(data))
      .catch((err) => console.error("Reports error:", err));
  }, []);

  // Hàm xử lý xuất file CSV
  const handleDownloadCSV = (report: any) => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      `Date,Energy Consumption,Total Alerts\n${report.date},${report.energy},${report.alerts}`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Energy_Report_${report.date}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl shadow p-6">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-bold">Daily Reports</h2>
        <span className="text-xs text-slate-500 font-medium">Export Ready</span>
      </div>

      <table className="w-full text-left">
        <thead>
          <tr className="border-b text-slate-500 text-sm">
            <th className="py-3">Date</th>
            <th className="py-3">Energy</th>
            <th className="py-3">Alerts</th>
            <th className="py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {reports.map((report) => (
            <tr key={report.date} className="hover:bg-slate-50">
              <td className="py-4 font-mono font-medium">{report.date}</td>
              <td className="py-4">{report.energy}</td>
              <td className="py-4">
                <span className="px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 font-semibold text-xs">
                  {report.alerts} Alerts
                </span>
              </td>
              <td className="py-4 text-right">
                <button
                  onClick={() => handleDownloadCSV(report)}
                  className="bg-green-600 hover:bg-green-700 active:scale-95 text-white text-xs px-3.5 py-2 rounded-lg transition-all shadow-sm font-semibold inline-flex items-center gap-1.5"
                >
                  📥 Export CSV
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}