import { fetchAuthSession } from "aws-amplify/auth";

const rawApiBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL;

if (!rawApiBaseUrl) {
  throw new Error(
    "Thiếu NEXT_PUBLIC_API_BASE_URL."
  );
}

const API_BASE_URL = rawApiBaseUrl.replace(
  /\/+$/,
  ""
);

type ApiErrorBody = {
  message?: string;
  error?: string;
};

export async function apiGet<T>(
  path: string
): Promise<T> {
  const session = await fetchAuthSession();

  const accessToken =
    session.tokens?.accessToken?.toString();

  if (!accessToken) {
    throw new Error(
      "Không tìm thấy JWT. Vui lòng đăng nhập lại."
    );
  }

  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      cache: "no-store",
    }
  );

  const responseText = await response.text();

  let responseBody: unknown = {};

  if (responseText) {
    try {
      responseBody = JSON.parse(responseText);
    } catch {
      responseBody = {
        message: responseText,
      };
    }
  }

  if (!response.ok) {
    const errorBody =
      responseBody as ApiErrorBody;

    throw new Error(
      errorBody.message ||
        errorBody.error ||
        `API trả về lỗi ${response.status}.`
    );
  }

  return responseBody as T;
}