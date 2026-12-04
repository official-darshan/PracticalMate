import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function computePracticeStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;

  const uniqueDayKeys = new Set(
    dates.map((d) => d.toISOString().slice(0, 10))
  );

  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);
  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  let cursor: Date | null = null;
  if (uniqueDayKeys.has(todayKey)) {
    cursor = new Date(`${todayKey}T00:00:00.000Z`);
  } else if (uniqueDayKeys.has(yesterdayKey)) {
    cursor = new Date(`${yesterdayKey}T00:00:00.000Z`);
  } else {
    return 0;
  }

  let streak = 0;
  while (cursor) {
    const key = cursor.toISOString().slice(0, 10);
    if (!uniqueDayKeys.has(key)) break;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

export async function GET() {
  try {
    const sessionUser = await getCurrentUser();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [subject, userSkills, submissions] = await Promise.all([
      prisma.subject.findFirst({
        where: { isActive: true },
        orderBy: { name: "asc" },
        include: {
          topics: {
            orderBy: { order: "asc" },
            include: {
              subTopics: {
                orderBy: { order: "asc" },
                select: { id: true },
              },
            },
          },
        },
      }),
      prisma.userSkill.findMany({
        where: { userId: sessionUser.id },
        select: { subTopicId: true },
      }),
      prisma.submission.findMany({
        where: { userId: sessionUser.id },
        select: {
          problemId: true,
          totalScore: true,
          createdAt: true,
        },
      }),
    ]);

    const masteredSet = new Set(userSkills.map((s) => s.subTopicId));
    const subjectName = subject?.name || "Python";

    let totalSubTopics = 0;
    let masteredCount = 0;

    const topics = (subject?.topics ?? []).map((topic) => {
      const total = topic.subTopics.length;
      const mastered = topic.subTopics.filter((st) =>
        masteredSet.has(st.id)
      ).length;
      totalSubTopics += total;
      masteredCount += mastered;
      const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;

      return {
        id: topic.id,
        name: topic.name,
        mastered,
        total,
        percent,
      };
    });

    const skillPercent =
      totalSubTopics > 0
        ? Math.round((masteredCount / totalSubTopics) * 100)
        : 0;

    const totalPoints = submissions.reduce((sum, s) => sum + s.totalScore, 0);
    const averageScore =
      submissions.length > 0
        ? Math.round((totalPoints / submissions.length) * 10) / 10
        : 0;
    const problemsSolved = new Set(submissions.map((s) => s.problemId)).size;
    const streak = computePracticeStreak(submissions.map((s) => s.createdAt));

    return NextResponse.json(
      {
        subjectName,
        streak,
        skillPercent,
        masteredCount,
        totalSubTopics,
        totalPoints,
        averageScore,
        problemsSolved,
        topics,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/progress error:", error);
    return NextResponse.json(
      { error: "Failed to load course progress." },
      { status: 500 }
    );
  }
}
