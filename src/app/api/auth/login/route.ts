
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

function extractRefreshToken(data: Record<string, unknown>): string | null {
  if (typeof data.refreshToken === "string" && data.refreshToken) {
    return data.refreshToken;
  }
  if (typeof data.refresh_token === "string" && data.refresh_token) {
    return data.refresh_token;
  }
  for (const key of ["data", "payload"] as const) {
    const nested = data[key];
    if (nested && typeof nested === "object") {
      const record = nested as Record<string, unknown>;
      if (typeof record.refreshToken === "string" && record.refreshToken) {
        return record.refreshToken;
      }
      if (typeof record.refresh_token === "string" && record.refresh_token) {
        return record.refresh_token;
      }
    }
  }
  return null;
}

export async function POST(request: NextRequest) {
  try {
    const baseUrl = process.env.ISHOP_URL;
    if (!baseUrl) {
      return NextResponse.json(
        { message: "ISHOP_URL is not configured" },
        { status: 500 },
      );
    }

    const loginData = await request.json();

    const response = await fetch(
      `${baseUrl}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
        signal: AbortSignal.timeout(15000),
      },
    );

    const rawText = await response.text();
    let responseData: Record<string, unknown>;
    try {
      responseData = rawText ? JSON.parse(rawText) : {};
    } catch {
      responseData = { message: rawText || response.statusText };
    }

    if (!response.ok) {
      if (!responseData.message) {
        const errObj = responseData.error as
          | { description?: string }
          | undefined;
        if (errObj?.description) {
          responseData.message = errObj.description;
        }
      }
      return NextResponse.json(responseData, { status: response.status });
    }

    // add refresh token to cookie
    const refreshToken = extractRefreshToken(responseData);
    if (refreshToken) {
      const cookieData = await cookies();
      cookieData.set("refresh_ishop_token", refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      });
    }

    return NextResponse.json(responseData, { status: response.status });
  } catch (error) {
    console.error("Login route error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}
