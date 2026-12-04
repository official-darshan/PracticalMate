import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      {
        theme: sessionUser.theme,
        language: sessionUser.language,
        hasSeenWelcome: sessionUser.hasSeenWelcome,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/settings error:", error);
    return NextResponse.json(
      { error: "Failed to load settings." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const data: {
      theme?: string;
      language?: string;
      hasSeenWelcome?: boolean;
    } = {};

    if (body.theme !== undefined) {
      if (body.theme !== "light" && body.theme !== "dark") {
        return NextResponse.json(
          { error: 'Theme must be "light" or "dark".' },
          { status: 400 }
        );
      }
      data.theme = body.theme;
    }

    if (body.language !== undefined) {
      if (body.language !== "en" && body.language !== "hi") {
        return NextResponse.json(
          { error: 'Language must be "en" or "hi".' },
          { status: 400 }
        );
      }
      data.language = body.language;
    }

    if (body.hasSeenWelcome !== undefined) {
      if (typeof body.hasSeenWelcome !== "boolean") {
        return NextResponse.json(
          { error: "hasSeenWelcome must be a boolean." },
          { status: 400 }
        );
      }
      data.hasSeenWelcome = body.hasSeenWelcome;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No valid settings fields provided." },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: sessionUser.id },
      data,
      select: {
        theme: true,
        language: true,
        hasSeenWelcome: true,
      },
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("PUT /api/settings error:", error);
    return NextResponse.json(
      { error: "Failed to update settings." },
      { status: 500 }
    );
  }
}
