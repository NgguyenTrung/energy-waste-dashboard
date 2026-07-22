"use client";

import Header from "./layout/Header";
import Sidebar from "./layout/Sidebar";
import Footer from "./layout/Footer";

import SummaryCards from "./dashboard/SummaryCards";
import DeviceCards from "./dashboard/DeviceCards";

import PowerChart from "./charts/PowerChart";
import EnergyBarChart from "./charts/EnergyBarChart";
import AlertPieChart from "./charts/AlertPieChart";

import TelemetryTable from "./dashboard/TelemetryTable";
import AlertTimeline from "./dashboard/AlertTimeline";
import ReportTable from "./dashboard/ReportTable";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-100">

      <Sidebar />

      <div className="ml-64">

        <Header />

        <main className="p-8 space-y-8">

          <SummaryCards />

          <DeviceCards />

          {/* Charts */}

          <div className="grid grid-cols-3 gap-6">

            <PowerChart />

            <EnergyBarChart />

            <AlertPieChart />

          </div>

          <TelemetryTable />

          <AlertTimeline />

          <ReportTable />

        </main>

        <Footer />

      </div>

    </div>
  );
}