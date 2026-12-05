
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const baseUrl = process.env.ISHOP_URL;
    if (!baseUrl) {
      return NextResponse.json(
        { message: "ISHOP_URL is not configured" },
        { status: 500 },
      );
    }

    const registerData = await request.json();
    const { confirmPassword: _confirmPassword, ...rest } = registerData;
    const payload = {
      ...rest,
      address: rest.address ?? {},
    };

    // logic of register to server
    const response = await fetch(
      `${baseUrl}/users/user-signup?emailVerified=true`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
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

    if (!response.ok && !responseData.message) {
      const errObj = responseData.error as
        | { description?: string }
        | undefined;
      if (errObj?.description) {
        responseData.message = errObj.description;
      }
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
