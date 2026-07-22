"use client";

import { Bell, RefreshCcw, UserCircle2 } from "lucide-react";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b">

      <div className="h-20 px-8 flex items-center justify-between">

        <div>

          <h1 className="text-3xl font-bold text-green-700">
            Smart Home Energy Dashboard
          </h1>

          <p className="text-gray-500">
            AWS Serverless Monitoring Platform
          </p>

        </div>

        <div className="flex items-center gap-6">

          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700">

            <RefreshCcw size={18} />

            Refresh

          </button>

          <div className="relative">

            <Bell className="text-gray-600" size={24} />

            <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center">

              6

            </span>

          </div>

          <UserCircle2
            size={36}
            className="text-green-700"
          />

        </div>

      </div>

    </header>
  );
}