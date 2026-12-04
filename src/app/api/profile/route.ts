import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ALLOWED_ACCOUNT_TYPES = new Set([
  "student",
  "professional",
  "business_owner",
  "individual",
]);

const PROFILE_SELECT = {
  id: true,
  name: true,
  email: true,
  avatarUrl: true,
  gender: true,
  phone: true,
  accountType: true,
  country: true,
  state: true,
  city: true,
  address: true,
  companyName: true,
  profileCompleted: true,
  skillsCompleted: true,
  hasSeenWelcome: true,
  theme: true,
  language: true,
  createdAt: true,
} as const;

function cleanOptionalString(value: unknown, maxLength = 200): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      select: PROFILE_SELECT,
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("GET /api/profile error:", error);
    return NextResponse.json(
      { error: "Failed to load profile." },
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

    const name =
      typeof body.name === "string" ? body.name.trim() : sessionUser.name;
    if (name.length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters long." },
        { status: 400 }
      );
    }

    const accountTypeRaw = cleanOptionalString(body.accountType, 40);
    if (accountTypeRaw && !ALLOWED_ACCOUNT_TYPES.has(accountTypeRaw)) {
      return NextResponse.json(
        { error: "Invalid accountType." },
        { status: 400 }
      );
    }

    const avatarUrl = cleanOptionalString(body.avatarUrl, 200_000);
    const gender = cleanOptionalString(body.gender, 40);
    const phone = cleanOptionalString(body.phone, 40);
    const country = cleanOptionalString(body.country, 100);
    const state = cleanOptionalString(body.state, 100);
    const city = cleanOptionalString(body.city, 100);
    const address = cleanOptionalString(body.address, 300);
    const companyName = cleanOptionalString(body.companyName, 150);

    const updatedUser = await prisma.user.update({
      where: { id: sessionUser.id },
      data: {
        name,
        avatarUrl,
        gender,
        phone,
        accountType: accountTypeRaw,
        country,
        state,
        city,
        address,
        companyName,
        profileCompleted: true,
      },
      select: PROFILE_SELECT,
    });

    return NextResponse.json({ user: updatedUser }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/profile error:", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
