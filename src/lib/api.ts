const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://b3y88zqv9a.execute-api.ap-southeast-1.amazonaws.com";

// 1. Telemetry API (Đã thêm /rooms)
export async function getTelemetry() {
  const response = await fetch(`${API_URL}/rooms/telemetry`, { cache: "no-store" });
  if (!response.ok) throw new Error("Failed to fetch telemetry data");
  return response.json();
}

// 2. Alerts API (Đã thêm /rooms)
export async function getAlerts() {
  const response = await fetch(`${API_URL}/rooms/alerts`, { cache: "no-store" });
  if (!response.ok) throw new Error("Failed to fetch alerts data");
  return response.json();
}

// 3. Reports API (Đã thêm /rooms)
export async function getReports() {
  const response = await fetch(`${API_URL}/rooms/reports`, { cache: "no-store" });
  if (!response.ok) throw new Error("Failed to fetch reports data");
  return response.json();
}