
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { findDevUser } from "@/lib/devAuthStore";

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

async function setRefreshCookie(refreshToken: string) {
  const cookieData = await cookies();
  cookieData.set("refresh_ishop_token", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
}

/** DummyJSON /auth/login expects a username; resolve email to username when needed. */
async function resolveDummyUsername(
  baseUrl: string,
  identifier: string,
): Promise<string> {
  if (!identifier.includes("@")) {
    return identifier;
  }
  try {
    const lookup = await fetch(
      `${baseUrl}/users/filter?key=email&value=${encodeURIComponent(identifier)}`,
      { signal: AbortSignal.timeout(10000) },
    );
    if (!lookup.ok) return identifier;
    const data = (await lookup.json()) as {
      users?: Array<{ username?: string }>;
    };
    return data.users?.[0]?.username || identifier;
  } catch {
    return identifier;
  }
}

export async function POST(request: NextRequest) {
  try {
    const baseUrl =
      process.env.DUMMY_BASE_URL ?? process.env.NEXT_PUBLIC_DUMMY_BASE_URL;
    if (!baseUrl) {
      return NextResponse.json(
        { message: "DUMMY_BASE_URL is not configured" },
        { status: 500 },
      );
    }

    const loginData = await request.json();
    const identifier = String(
      loginData.gmail ?? loginData.email ?? loginData.username ?? "",
    ).trim();
    const password = String(loginData.password ?? "");

    // Allow users registered via /api/auth/register in this session to log in
    const devUser = identifier ? findDevUser(identifier) : undefined;
    if (devUser) {
      if (devUser.password !== password) {
        return NextResponse.json(
          { message: "Invalid email or password" },
          { status: 401 },
        );
      }

      const refreshToken = `dummy-refresh-${devUser.id}-${Date.now()}`;
      await setRefreshCookie(refreshToken);

      return NextResponse.json({
        id: devUser.id,
        username: devUser.username,
        email: devUser.email,
        image: devUser.profile,
        accessToken: `dummy-access-${devUser.id}-${Date.now()}`,
        refreshToken,
      });
    }

    const username = await resolveDummyUsername(baseUrl, identifier);

    const response = await fetch(`${baseUrl}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        password,
        expiresInMins: 60,
      }),
      signal: AbortSignal.timeout(15000),
    });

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

    const refreshToken = extractRefreshToken(responseData);
    if (refreshToken) {
      await setRefreshCookie(refreshToken);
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
