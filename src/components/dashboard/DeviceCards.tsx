"use client";

import {
  AirVent,
  Tv,
  Lightbulb,
  Laptop,
} from "lucide-react";

const devices = [
  {
    name: "Air Conditioner",
    room: "Lab-01",
    power: "198 W",
    status: "ON",
    icon: <AirVent size={28} />,
  },
  {
    name: "Television",
    room: "Meeting Room",
    power: "0 W",
    status: "OFF",
    icon: <Tv size={28} />,
  },
  {
    name: "Lighting",
    room: "Office",
    power: "45 W",
    status: "ON",
    icon: <Lightbulb size={28} />,
  },
  {
    name: "Computer",
    room: "Lab-02",
    power: "165 W",
    status: "ON",
    icon: <Laptop size={28} />,
  },
];

export default function DeviceCards() {
  return (
    <div>

      <h2 className="text-xl font-bold mb-4">

        Device Status

      </h2>

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">

        {devices.map((device) => (
          <div
            key={device.name}
            className="bg-white rounded-xl shadow p-5"
          >
            <div className="flex justify-between">

              <div className="text-green-700">
                {device.icon}
              </div>

              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  device.status === "ON"
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {device.status}
              </span>
            </div>

            <h3 className="font-bold mt-5">

              {device.name}

            </h3>

            <p className="text-gray-500">

              {device.room}

            </p>

            <p className="text-2xl font-bold mt-3">

              {device.power}

            </p>

          </div>
        ))}
      </div>
    </div>
  );
}