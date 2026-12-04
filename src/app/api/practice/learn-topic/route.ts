import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as { subTopicId?: string };
    const subTopicId = String(body.subTopicId ?? "").trim();

    if (!subTopicId) {
      return NextResponse.json(
        { error: "subTopicId is required." },
        { status: 400 }
      );
    }

    const subTopic = await prisma.subTopic.findUnique({
      where: { id: subTopicId },
      include: { topic: true },
    });

    if (!subTopic) {
      return NextResponse.json(
        { error: "Sub-topic not found." },
        { status: 404 }
      );
    }

    const skill = await prisma.userSkill.upsert({
      where: {
        userId_subTopicId: {
          userId: user.id,
          subTopicId,
        },
      },
      update: {
        source: "suggested",
        learnedAt: new Date(),
      },
      create: {
        userId: user.id,
        subTopicId,
        source: "suggested",
      },
      include: {
        subTopic: {
          include: { topic: true },
        },
      },
    });

    return NextResponse.json({
      ok: true,
      skill: {
        id: skill.id,
        subTopicId: skill.subTopicId,
        subTopicName: skill.subTopic.name,
        topicName: skill.subTopic.topic.name,
        source: skill.source,
        learnedAt: skill.learnedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("POST /api/practice/learn-topic error:", error);
    return NextResponse.json(
      { error: "Failed to save learned topic." },
      { status: 500 }
    );
  }
}
