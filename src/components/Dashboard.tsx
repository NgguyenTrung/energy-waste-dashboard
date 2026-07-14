"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  apiGetAlerts,
  apiGetReportDownload,
  apiGetReports,
  apiGetRoom,
  apiGetTelemetry,
} from "@/lib/api";

type DataItem = Record<string, unknown>;

type RoomResponse = {
  room?: DataItem;
  message?: string;
  requestedBy?: string;
};

type ListResponse = {
  success?: boolean;
  count?: number;
  roomId?: string;
  items?: DataItem[];
  message?: string;
  requestedBy?: string;
};

type ReportDownloadResponse = {
  roomId?: string;
  reportDate?: string;
  fileName?: string;
  downloadUrl?: string;
  expiresIn?: number;
  message?: string;
  requestedBy?: string;
};

type DashboardProps = {
  email: string;
  onSignOut: () => Promise<void>;
};

function displayValue(
  value: unknown,
  fallback = "-"
): string {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return fallback;
  }

  if (typeof value === "boolean") {
    return value ? "Có" : "Không";
  }

  return String(value);
}

function getRecord(
  value: unknown
): Record<string, unknown> | null {
  if (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  ) {
    return value as Record<string, unknown>;
  }

  return null;
}

function getFirstValue(
  item: DataItem,
  keys: string[]
): unknown {
  for (const key of keys) {
    const value = item[key];

    if (
      value !== null &&
      value !== undefined &&
      value !== ""
    ) {
      return value;
    }
  }

  return undefined;
}

/*
 * Chuyển nhiều dạng dữ liệu về boolean.
 *
 * Hỗ trợ:
 * true / false
 * 1 / 0
 * "true" / "false"
 * "yes" / "no"
 * "có" / "không"
 */
function parseBooleanValue(
  value: unknown
): boolean | null {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "number") {
    if (value === 1) {
      return true;
    }

    if (value === 0) {
      return false;
    }
  }

  if (typeof value === "string") {
    const normalizedValue = value
      .trim()
      .toLowerCase();

    if (
      [
        "true",
        "1",
        "yes",
        "on",
        "occupied",
        "presence",
        "có",
      ].includes(normalizedValue)
    ) {
      return true;
    }

    if (
      [
        "false",
        "0",
        "no",
        "off",
        "unoccupied",
        "absence",
        "không",
      ].includes(normalizedValue)
    ) {
      return false;
    }
  }

  return null;
}

/*
 * Lấy giá trị số từ một object.
 */
function getNumberValue(
  item: DataItem | undefined,
  keys: string[],
  fallback: number
): number {
  if (!item) {
    return fallback;
  }

  const rawValue = getFirstValue(
    item,
    keys
  );

  const numberValue =
    typeof rawValue === "number"
      ? rawValue
      : Number(rawValue);

  if (!Number.isFinite(numberValue)) {
    return fallback;
  }

  return numberValue;
}

/*
 * Xác định telemetry có phải là
 * trường hợp lãng phí điện hay không.
 *
 * Ưu tiên dùng isWaste hoặc wasteDetected
 * nếu backend đã trả về.
 *
 * Nếu chưa có, frontend tự tính:
 *
 * deviceStatus = ON
 * occupancy = false
 * power >= thresholdPower
 */
function detectTelemetryWaste(
  item: DataItem,
  thresholdPower: number
): boolean | null {
  const explicitWasteValue =
    parseBooleanValue(
      getFirstValue(item, [
        "isWaste",
        "wasteDetected",
        "waste",
      ])
    );

  if (explicitWasteValue !== null) {
    return explicitWasteValue;
  }

  const deviceStatus = String(
    getFirstValue(item, [
      "deviceStatus",
      "deviceState",
      "status",
    ]) ?? ""
  )
    .trim()
    .toUpperCase();

  const occupancy = parseBooleanValue(
    getFirstValue(item, [
      "occupancy",
      "occupied",
      "presence",
    ])
  );

  const rawPower = getFirstValue(
    item,
    [
      "powerW",
      "power",
      "currentPower",
    ]
  );

  const power =
    typeof rawPower === "number"
      ? rawPower
      : Number(rawPower);

  if (
    !deviceStatus ||
    occupancy === null ||
    !Number.isFinite(power)
  ) {
    return null;
  }

  return (
    deviceStatus === "ON" &&
    occupancy === false &&
    power >= thresholdPower
  );
}

function getRoomId(item: DataItem): string {
  if (typeof item.roomId === "string") {
    return item.roomId;
  }

  if (
    typeof item.PK === "string" &&
    item.PK.startsWith("ROOM#")
  ) {
    return item.PK.replace("ROOM#", "");
  }

  return "lab-01";
}

function getReportDate(
  item: DataItem
): string {
  if (typeof item.reportDate === "string") {
    return item.reportDate;
  }

  if (typeof item.date === "string") {
    return item.date;
  }

  if (
    typeof item.SK === "string" &&
    item.SK.startsWith("REPORT#")
  ) {
    return item.SK.replace("REPORT#", "");
  }

  return "";
}

function getTimestamp(
  item: DataItem
): string {
  const directTimestamp = getFirstValue(
    item,
    [
      "timestamp",
      "createdAt",
      "generatedAt",
    ]
  );

  if (directTimestamp !== undefined) {
    return displayValue(directTimestamp);
  }

  if (typeof item.SK === "string") {
    const prefixes = [
      "TELEMETRY#",
      "ALERT#",
    ];

    for (const prefix of prefixes) {
      if (item.SK.startsWith(prefix)) {
        return item.SK.replace(prefix, "");
      }
    }
  }

  return "-";
}

function getReportSummaryValue(
  report: DataItem,
  keys: string[]
): unknown {
  const directValue = getFirstValue(
    report,
    keys
  );

  if (directValue !== undefined) {
    return directValue;
  }

  const summary = getRecord(report.summary);

  if (!summary) {
    return undefined;
  }

  return getFirstValue(summary, keys);
}

function SummaryCard({
  title,
  value,
  description,
}: {
  title: string;
  value: number | string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">
        {title}
      </p>

      <p className="mt-2 text-3xl font-bold text-slate-900">
        {value}
      </p>

      <p className="mt-2 text-sm text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default function Dashboard({
  email,
  onSignOut,
}: DashboardProps) {
  const [selectedRoom, setSelectedRoom] =
    useState("lab-01");

  const [rooms, setRooms] = useState<
    DataItem[]
  >([]);

  const [telemetry, setTelemetry] = useState<
    DataItem[]
  >([]);

  const [alerts, setAlerts] = useState<
    DataItem[]
  >([]);

  const [reports, setReports] = useState<
    DataItem[]
  >([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [downloadingDate, setDownloadingDate] =
    useState("");

  /*
   * Tìm dữ liệu của phòng đang chọn.
   */
  const selectedRoomItem = rooms.find(
    (room) =>
      getRoomId(room) === selectedRoom
  );

  /*
   * Đọc ngưỡng công suất từ dữ liệu phòng.
   *
   * Nếu không tìm thấy thì dùng mặc định 100 W.
   */
  const wasteThreshold = getNumberValue(
    selectedRoomItem,
    [
      "thresholdPower",
      "thresholdPowerW",
      "powerThreshold",
      "wasteThreshold",
      "threshold",
    ],
    100
  );

  const loadDashboard = useCallback(
    async () => {
      setLoading(true);
      setError("");

      try {
        const [
          roomResult,
          telemetryResult,
          alertsResult,
          reportsResult,
        ] = await Promise.all([
          apiGetRoom<RoomResponse>(
            selectedRoom
          ),

          apiGetTelemetry<ListResponse>(
            selectedRoom,
            20
          ),

          apiGetAlerts<ListResponse>(
            selectedRoom,
            20
          ),

          apiGetReports<ListResponse>(
            selectedRoom,
            20
          ),
        ]);

        const roomItems = roomResult.room
          ? [roomResult.room]
          : [];

        setRooms(roomItems);

        setTelemetry(
          Array.isArray(telemetryResult.items)
            ? telemetryResult.items
            : []
        );

        setAlerts(
          Array.isArray(alertsResult.items)
            ? alertsResult.items
            : []
        );

        setReports(
          Array.isArray(reportsResult.items)
            ? reportsResult.items
            : []
        );
      } catch (requestError) {
        setRooms([]);
        setTelemetry([]);
        setAlerts([]);
        setReports([]);

        setError(
          requestError instanceof Error
            ? requestError.message
            : "Không thể tải dữ liệu Dashboard."
        );
      } finally {
        setLoading(false);
      }
    },
    [selectedRoom]
  );

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  async function downloadReport(
    report: DataItem
  ) {
    const reportDate =
      getReportDate(report);

    if (!reportDate) {
      setError(
        "Metadata báo cáo không có reportDate hợp lệ."
      );

      return;
    }

    setDownloadingDate(reportDate);
    setError("");

    const downloadTab = window.open(
      "about:blank",
      "_blank"
    );

    if (downloadTab) {
      downloadTab.opener = null;
    }

    try {
      const result =
        await apiGetReportDownload<
          ReportDownloadResponse
        >(
          selectedRoom,
          reportDate
        );

      if (!result.downloadUrl) {
        throw new Error(
          result.message ||
            "API không trả về downloadUrl."
        );
      }

      if (downloadTab) {
        downloadTab.location.href =
          result.downloadUrl;
      } else {
        window.location.href =
          result.downloadUrl;
      }
    } catch (requestError) {
      downloadTab?.close();

      setError(
        requestError instanceof Error
          ? requestError.message
          : "Không thể tải báo cáo."
      );
    } finally {
      setDownloadingDate("");
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-800 bg-slate-950 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
              AWS Serverless Project
            </p>

            <h1 className="mt-1 text-xl font-bold">
              Smart Home Energy Waste Monitoring
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">
                {email}
              </p>

              <p className="text-xs text-slate-400">
                Cognito authenticated
              </p>
            </div>

            <button
              type="button"
              onClick={() => void onSignOut()}
              className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium hover:bg-slate-800"
            >
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        <section className="flex flex-col justify-between gap-4 rounded-2xl bg-emerald-700 p-6 text-white shadow-lg md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">
              Energy Monitoring Dashboard
            </h2>

            <p className="mt-2 text-sm text-emerald-50">
              Theo dõi điện năng, cảnh báo lãng phí
              và báo cáo hằng ngày.
            </p>

            <p className="mt-2 text-xs text-emerald-100">
              Ngưỡng phát hiện lãng phí:{" "}
              {wasteThreshold} W
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="room"
              className="text-sm font-medium"
            >
              Phòng:
            </label>

            <select
              id="room"
              value={selectedRoom}
              onChange={(event) =>
                setSelectedRoom(
                  event.target.value
                )
              }
              className="rounded-lg bg-white px-4 py-2 text-sm text-slate-900"
            >
              {rooms.length === 0 && (
                <option value="lab-01">
                  lab-01
                </option>
              )}

              {rooms.map((room, index) => {
                const roomId =
                  getRoomId(room);

                return (
                  <option
                    key={`${roomId}-${index}`}
                    value={roomId}
                  >
                    {displayValue(
                      getFirstValue(room, [
                        "roomName",
                        "name",
                      ]),
                      roomId
                    )}
                  </option>
                );
              })}
            </select>

            <button
              type="button"
              onClick={() =>
                void loadDashboard()
              }
              disabled={loading}
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Đang tải..."
                : "Làm mới"}
            </button>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Rooms"
            value={rooms.length}
            description="Phòng đã cấu hình"
          />

          <SummaryCard
            title="Telemetry"
            value={telemetry.length}
            description="20 mẫu gần nhất"
          />

          <SummaryCard
            title="Alerts"
            value={alerts.length}
            description="Cảnh báo gần nhất"
          />

          <SummaryCard
            title="Reports"
            value={reports.length}
            description="Báo cáo đã tạo"
          />
        </section>

        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow-sm">
            Đang tải dữ liệu từ API Gateway...
          </div>
        ) : (
          <>
            <section className="rounded-2xl bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-lg font-bold">
                  Telemetry gần nhất
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-6 py-3">
                        Thời gian
                      </th>

                      <th className="px-6 py-3">
                        Thiết bị
                      </th>

                      <th className="px-6 py-3">
                        Công suất
                      </th>

                      <th className="px-6 py-3">
                        Trạng thái
                      </th>

                      <th className="px-6 py-3">
                        Có người
                      </th>

                      <th className="px-6 py-3">
                        Lãng phí
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {telemetry.map(
                      (item, index) => {
                        const wasteStatus =
                          detectTelemetryWaste(
                            item,
                            wasteThreshold
                          );

                        return (
                          <tr
                            key={displayValue(
                              item.SK,
                              String(index)
                            )}
                          >
                            <td className="whitespace-nowrap px-6 py-3">
                              {getTimestamp(item)}
                            </td>

                            <td className="px-6 py-3">
                              {displayValue(
                                getFirstValue(
                                  item,
                                  [
                                    "deviceName",
                                    "deviceId",
                                    "sensorId",
                                  ]
                                )
                              )}
                            </td>

                            <td className="px-6 py-3 font-medium">
                              {displayValue(
                                getFirstValue(
                                  item,
                                  [
                                    "powerW",
                                    "power",
                                  ]
                                )
                              )}{" "}
                              W
                            </td>

                            <td className="px-6 py-3">
                              {displayValue(
                                getFirstValue(
                                  item,
                                  [
                                    "deviceStatus",
                                    "deviceState",
                                  ]
                                )
                              )}
                            </td>

                            <td className="px-6 py-3">
                              {displayValue(
                                getFirstValue(
                                  item,
                                  [
                                    "occupancy",
                                    "occupied",
                                  ]
                                )
                              )}
                            </td>

                            <td className="px-6 py-3">
                              {wasteStatus === null ? (
                                <span className="text-slate-400">
                                  -
                                </span>
                              ) : wasteStatus ? (
                                <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                  Có
                                </span>
                              ) : (
                                <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                                  Không
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      }
                    )}

                    {telemetry.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-8 text-center text-slate-500"
                        >
                          Chưa có telemetry.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-lg font-bold">
                  Cảnh báo lãng phí
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-6 py-3">
                        Thời gian
                      </th>

                      <th className="px-6 py-3">
                        Thiết bị
                      </th>

                      <th className="px-6 py-3">
                        Công suất
                      </th>

                      <th className="px-6 py-3">
                        Nội dung
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {alerts.map(
                      (item, index) => (
                        <tr
                          key={displayValue(
                            item.SK,
                            String(index)
                          )}
                        >
                          <td className="whitespace-nowrap px-6 py-3">
                            {getTimestamp(item)}
                          </td>

                          <td className="px-6 py-3">
                            {displayValue(
                              getFirstValue(
                                item,
                                [
                                  "deviceName",
                                  "deviceId",
                                  "sensorId",
                                ]
                              )
                            )}
                          </td>

                          <td className="px-6 py-3 font-medium text-red-600">
                            {displayValue(
                              getFirstValue(
                                item,
                                [
                                  "powerW",
                                  "power",
                                ]
                              )
                            )}{" "}
                            W
                          </td>

                          <td className="px-6 py-3">
                            {displayValue(
                              getFirstValue(
                                item,
                                [
                                  "message",
                                  "reason",
                                ]
                              ),
                              "Phát hiện lãng phí điện"
                            )}
                          </td>
                        </tr>
                      )
                    )}

                    {alerts.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-6 py-8 text-center text-slate-500"
                        >
                          Chưa có cảnh báo.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl bg-white shadow-sm">
              <div className="border-b border-slate-200 px-6 py-4">
                <h2 className="text-lg font-bold">
                  Báo cáo điện năng
                </h2>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-6 py-3">
                        Ngày
                      </th>

                      <th className="px-6 py-3">
                        Telemetry
                      </th>

                      <th className="px-6 py-3">
                        Alerts
                      </th>

                      <th className="px-6 py-3">
                        Điện năng
                      </th>

                      <th className="px-6 py-3">
                        Công suất TB
                      </th>

                      <th className="px-6 py-3">
                        Thao tác
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {reports.map(
                      (item, index) => {
                        const reportDate =
                          getReportDate(item);

                        return (
                          <tr
                            key={
                              reportDate ||
                              String(index)
                            }
                          >
                            <td className="px-6 py-3 font-medium">
                              {displayValue(
                                reportDate
                              )}
                            </td>

                            <td className="px-6 py-3">
                              {displayValue(
                                getReportSummaryValue(
                                  item,
                                  [
                                    "telemetryCount",
                                    "totalTelemetry",
                                  ]
                                )
                              )}
                            </td>

                            <td className="px-6 py-3">
                              {displayValue(
                                getReportSummaryValue(
                                  item,
                                  [
                                    "alertCount",
                                    "totalAlerts",
                                  ]
                                )
                              )}
                            </td>

                            <td className="px-6 py-3">
                              {displayValue(
                                getReportSummaryValue(
                                  item,
                                  [
                                    "totalEnergyKwh",
                                    "energyKwh",
                                  ]
                                )
                              )}{" "}
                              kWh
                            </td>

                            <td className="px-6 py-3">
                              {displayValue(
                                getReportSummaryValue(
                                  item,
                                  [
                                    "averagePowerW",
                                    "avgPowerW",
                                  ]
                                )
                              )}{" "}
                              W
                            </td>

                            <td className="px-6 py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  void downloadReport(
                                    item
                                  )
                                }
                                disabled={
                                  !reportDate ||
                                  downloadingDate ===
                                    reportDate
                                }
                                className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                {downloadingDate ===
                                reportDate
                                  ? "Đang tạo URL..."
                                  : "Tải JSON"}
                              </button>
                            </td>
                          </tr>
                        );
                      }
                    )}

                    {reports.length === 0 && (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-6 py-8 text-center text-slate-500"
                        >
                          Chưa có báo cáo.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}