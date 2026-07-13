import { fetchAuthSession } from "aws-amplify/auth";

/*
 * Đọc API Base URL từ .env.local.
 */
const rawApiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL;

if (!rawApiBaseUrl) {
  throw new Error(
    "Thiếu NEXT_PUBLIC_API_BASE_URL trong file .env.local."
  );
}

/*
 * Xóa dấu "/" thừa ở cuối URL.
 *
 * Ví dụ:
 * https://example.com/
 * thành:
 * https://example.com
 */
export const API_BASE_URL =
  rawApiBaseUrl.replace(/\/+$/, "");

type ApiErrorBody = {
  message?: string;
  error?: string;
};

/*
 * Giới hạn số lượng bản ghi để tránh truyền
 * giá trị âm, NaN hoặc quá lớn.
 */
function normalizeLimit(limit: number): number {
  if (!Number.isFinite(limit)) {
    return 20;
  }

  return Math.max(
    1,
    Math.min(Math.floor(limit), 100)
  );
}

/*
 * Mã hóa roomId trước khi đưa vào URL.
 */
function encodeRoomId(roomId: string): string {
  const normalizedRoomId = roomId.trim();

  if (!normalizedRoomId) {
    throw new Error("roomId không được để trống.");
  }

  return encodeURIComponent(normalizedRoomId);
}

/*
 * Các đường dẫn đúng với route đã tạo
 * trong API Gateway.
 */
export const apiPaths = {
  health(): string {
    return "/health";
  },

  room(roomId: string): string {
    return `/rooms/${encodeRoomId(roomId)}`;
  },

  telemetry(
    roomId: string,
    limit = 20
  ): string {
    const validLimit = normalizeLimit(limit);

    return (
      `/rooms/${encodeRoomId(roomId)}` +
      `/telemetry?limit=${validLimit}`
    );
  },

  alerts(
    roomId: string,
    limit = 20
  ): string {
    const validLimit = normalizeLimit(limit);

    return (
      `/rooms/${encodeRoomId(roomId)}` +
      `/alerts?limit=${validLimit}`
    );
  },

  reports(
    roomId: string,
    limit = 20
  ): string {
    const validLimit = normalizeLimit(limit);

    return (
      `/rooms/${encodeRoomId(roomId)}` +
      `/reports?limit=${validLimit}`
    );
  },

  reportDownload(
    roomId: string,
    reportDate: string
  ): string {
    const normalizedDate = reportDate.trim();

    if (!normalizedDate) {
      throw new Error(
        "reportDate không được để trống."
      );
    }

    return (
      `/rooms/${encodeRoomId(roomId)}` +
      `/reports/${encodeURIComponent(
        normalizedDate
      )}/download`
    );
  },
};

/*
 * Lấy Access Token từ phiên Cognito.
 *
 * API Gateway JWT Authorizer của project
 * đã được kiểm thử thành công bằng Access Token.
 */
async function getAccessToken(): Promise<string> {
  let session = await fetchAuthSession();

  let accessToken =
    session.tokens?.accessToken?.toString();

  /*
   * Nếu phiên hiện tại chưa có token,
   * thử làm mới phiên một lần.
   */
  if (!accessToken) {
    session = await fetchAuthSession({
      forceRefresh: true,
    });

    accessToken =
      session.tokens?.accessToken?.toString();
  }

  if (!accessToken) {
    throw new Error(
      "Phiên đăng nhập không có Access Token. " +
        "Hãy đăng xuất rồi đăng nhập lại."
    );
  }

  return accessToken;
}

/*
 * Đọc body response.
 *
 * Nếu body là JSON thì parse thành object.
 * Nếu body không phải JSON thì giữ dưới dạng message.
 */
async function parseResponseBody(
  response: Response
): Promise<unknown> {
  const responseText = await response.text();

  if (!responseText) {
    return {};
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return {
      message: responseText,
    };
  }
}

/*
 * Hàm GET tổng quát cho các route
 * được bảo vệ bằng JWT.
 */
export async function apiGet<T>(
  path: string
): Promise<T> {
  const accessToken = await getAccessToken();

  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  const requestUrl =
    `${API_BASE_URL}${normalizedPath}`;

  let response: Response;

  try {
    response = await fetch(requestUrl, {
      method: "GET",
      headers: {
        Authorization:
          `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
  } catch (requestError) {
    const errorMessage =
      requestError instanceof Error
        ? requestError.message
        : "Lỗi mạng không xác định.";

    throw new Error(
      `Không thể kết nối đến API: ${requestUrl}. ` +
        errorMessage
    );
  }

  const responseBody =
    await parseResponseBody(response);

  if (!response.ok) {
    const errorBody =
      responseBody as ApiErrorBody;

    const serverMessage =
      errorBody.message ||
      errorBody.error ||
      "Không có thông báo lỗi từ máy chủ.";

    throw new Error(
      `API ${response.status}: ${serverMessage}`
    );
  }

  return responseBody as T;
}

/*
 * Các hàm gọi API cụ thể.
 *
 * Dashboard nên sử dụng các hàm này
 * thay vì tự ghép URL.
 */

export function apiGetRoom<T>(
  roomId: string
): Promise<T> {
  return apiGet<T>(
    apiPaths.room(roomId)
  );
}

export function apiGetTelemetry<T>(
  roomId: string,
  limit = 20
): Promise<T> {
  return apiGet<T>(
    apiPaths.telemetry(roomId, limit)
  );
}

export function apiGetAlerts<T>(
  roomId: string,
  limit = 20
): Promise<T> {
  return apiGet<T>(
    apiPaths.alerts(roomId, limit)
  );
}

export function apiGetReports<T>(
  roomId: string,
  limit = 20
): Promise<T> {
  return apiGet<T>(
    apiPaths.reports(roomId, limit)
  );
}

export function apiGetReportDownload<T>(
  roomId: string,
  reportDate: string
): Promise<T> {
  return apiGet<T>(
    apiPaths.reportDownload(
      roomId,
      reportDate
    )
  );
}