"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const data = [
  { device: "AC", energy: 320 },
  { device: "TV", energy: 90 },
  { device: "Light", energy: 60 },
  { device: "Computer", energy: 180 },
];

export default function EnergyBarChart() {
  return (
    <div className="bg-white rounded-xl shadow p-6">

      <h2 className="text-lg font-bold mb-4">
        Energy by Device
      </h2>

      <div className="h-80">

        <ResponsiveContainer width="100%" height="100%">

          <BarChart data={data}>

            <CartesianGrid strokeDasharray="3 3"/>

            <XAxis dataKey="device"/>

            <YAxis/>

            <Tooltip/>

            <Bar
              dataKey="energy"
              fill="#22c55e"
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}