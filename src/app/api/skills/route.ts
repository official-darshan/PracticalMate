import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const [subjects, user] = await Promise.all([
      prisma.subject.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
        select: {
          id: true,
          slug: true,
          name: true,
          description: true,
          isActive: true,
          topics: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              name: true,
              order: true,
              summary: true,
              learningObjectives: true,
              prerequisites: true,
              subTopics: {
                orderBy: { order: "asc" },
                select: {
                  id: true,
                  code: true,
                  name: true,
                  order: true,
                  summary: true,
                  exampleCode: true,
                  commonMistakes: true,
                  bestPractices: true,
                  difficulty: true,
                  estimatedTime: true,
                  prerequisites: true,
                },
              },
            },
          },
        },
      }),
      getCurrentUser(),
    ]);

    let checkedSubTopicIds: string[] = [];
    if (user) {
      const userSkills = await prisma.userSkill.findMany({
        where: { userId: user.id },
        select: { subTopicId: true },
      });
      checkedSubTopicIds = userSkills.map((s) => s.subTopicId);
    }

    return NextResponse.json(
      {
        subjects,
        checkedSubTopicIds,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/skills error:", error);
    return NextResponse.json(
      { error: "Failed to load skills curriculum." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { error: "Authentication required to save skills." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    // Mode 1: Bulk sync via { subTopicIds: string[] }
    if (Array.isArray(body.subTopicIds)) {
      const requestedIds: string[] = Array.from(
        new Set<string>(
          body.subTopicIds.filter(
            (id: unknown): id is string => typeof id === "string" && id.length > 0
          )
        )
      );

      const validSubTopics =
        requestedIds.length > 0
          ? await prisma.subTopic.findMany({
              where: { id: { in: requestedIds } },
              select: { id: true },
            })
          : [];
      const validIds = validSubTopics.map((s) => s.id);

      await prisma.$transaction(async (tx) => {
        await tx.userSkill.deleteMany({
          where: {
            userId: user.id,
            source: "checklist",
            ...(validIds.length > 0 ? { subTopicId: { notIn: validIds } } : {}),
          },
        });

        if (validIds.length > 0) {
          const existing = await tx.userSkill.findMany({
            where: {
              userId: user.id,
              subTopicId: { in: validIds },
            },
            select: { subTopicId: true },
          });
          const existingSet = new Set(existing.map((e) => e.subTopicId));
          const toCreate = validIds.filter((id) => !existingSet.has(id));

          if (toCreate.length > 0) {
            await tx.userSkill.createMany({
              data: toCreate.map((subTopicId) => ({
                userId: user.id,
                subTopicId,
                source: "checklist",
              })),
            });
          }
        }

        await tx.user.update({
          where: { id: user.id },
          data: { skillsCompleted: true },
        });
      });

      const [, updatedSkills] = await Promise.all([
        prisma.user.update({
          where: { id: user.id },
          data: { skillsCompleted: true },
        }),
        prisma.userSkill.findMany({
          where: { userId: user.id },
          select: { subTopicId: true },
        }),
      ]);

      return NextResponse.json(
        { checkedSubTopicIds: updatedSkills.map((s) => s.subTopicId) },
        { status: 200 }
      );
    }

    // Mode 2: Single toggle via { subTopicId: string, checked: boolean }
    if (
      typeof body.subTopicId === "string" &&
      typeof body.checked === "boolean"
    ) {
      const { subTopicId, checked } = body;

      const subTopic = await prisma.subTopic.findUnique({
        where: { id: subTopicId },
        select: { id: true },
      });

      if (!subTopic) {
        return NextResponse.json(
          { error: "Sub-topic not found." },
          { status: 404 }
        );
      }

      if (checked) {
        await prisma.userSkill.upsert({
          where: {
            userId_subTopicId: {
              userId: user.id,
              subTopicId,
            },
          },
          update: {
            source: "checklist",
          },
          create: {
            userId: user.id,
            subTopicId,
            source: "checklist",
          },
        });
      } else {
        await prisma.userSkill.deleteMany({
          where: {
            userId: user.id,
            subTopicId,
          },
        });
      }

      const [, updatedSkills] = await Promise.all([
        prisma.user.update({
          where: { id: user.id },
          data: { skillsCompleted: true },
        }),
        prisma.userSkill.findMany({
          where: { userId: user.id },
          select: { subTopicId: true },
        }),
      ]);

      return NextResponse.json(
        { checkedSubTopicIds: updatedSkills.map((s) => s.subTopicId) },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { error: "Provide either subTopicIds[] or subTopicId with checked." },
      { status: 400 }
    );
  } catch (error) {
    console.error("POST /api/skills error:", error);
    return NextResponse.json(
      { error: "Failed to save skill selections." },
      { status: 500 }
    );
  }
}
