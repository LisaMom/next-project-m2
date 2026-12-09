
import { NextRequest, NextResponse } from "next/server";
import { saveDevUser } from "@/lib/devAuthStore";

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

    const registerData = await request.json();
    const {
      confirmPassword: _confirmPassword,
      username,
      email,
      password,
      phoneNumber,
      profile,
    } = registerData;

    const payload = {
      username,
      email,
      password,
      phone: phoneNumber,
      image: profile,
    };

    const response = await fetch(`${baseUrl}/users/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });

    const rawText = await response.text();
    let responseData: Record<string, unknown>;
    try {
      responseData = rawText ? JSON.parse(rawText) : {};
    } catch {
      responseData = { message: rawText || response.statusText };
    }

    if (!response.ok && !responseData.message) {
      const errObj = responseData.error as
        | { description?: string }
        | undefined;
      if (errObj?.description) {
        responseData.message = errObj.description;
      }
    }

    if (response.ok && username && email && password) {
      saveDevUser({
        id: (responseData.id as number | string | undefined) ?? Date.now(),
        username,
        email,
        password,
        phoneNumber,
        profile,
      });
    }

    return NextResponse.json(responseData, { status: response.status });
  } catch (error) {
    console.error("Register route error:", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}
