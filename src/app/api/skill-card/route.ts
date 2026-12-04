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

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

function deriveVerificationId(userId: string): string {
  const cleaned = userId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  return `PM-${cleaned.slice(-8).padStart(8, "0")}`;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [userSkills, submissions] = await Promise.all([
    prisma.userSkill.findMany({
      where: { userId: user.id },
      include: {
        subTopic: {
          include: {
            topic: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
      orderBy: [
        { subTopic: { topic: { order: "asc" } } },
        { subTopic: { order: "asc" } },
      ],
    }),
    prisma.submission.findMany({
      where: { userId: user.id },
      select: {
        problemId: true,
        totalScore: true,
        correctnessScore: true,
        efficiencyScore: true,
        readabilityScore: true,
        edgeCaseScore: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const topicMap = new Map<
    string,
    {
      topicId: string;
      topicName: string;
      topicOrder: number;
      subjectName: string;
      subTopics: Array<{
        id: string;
        name: string;
        source: "checklist" | "suggested";
        learnedAt: string;
      }>;
    }
  >();

  let checklistCount = 0;
  let suggestedCount = 0;
  let subjectName = "Python";

  for (const skill of userSkills) {
    const topic = skill.subTopic.topic;
    subjectName = topic.subject.name || "Python";
    const source: "checklist" | "suggested" =
      skill.source === "suggested" ? "suggested" : "checklist";

    if (source === "suggested") {
      suggestedCount += 1;
    } else {
      checklistCount += 1;
    }

    if (!topicMap.has(topic.id)) {
      topicMap.set(topic.id, {
        topicId: topic.id,
        topicName: topic.name,
        topicOrder: topic.order,
        subjectName,
        subTopics: [],
      });
    }

    topicMap.get(topic.id)!.subTopics.push({
      id: skill.subTopic.id,
      name: skill.subTopic.name,
      source,
      learnedAt: skill.learnedAt.toISOString(),
    });
  }

  const topics = Array.from(topicMap.values()).sort(
    (a, b) => a.topicOrder - b.topicOrder
  );

  const submissionCount = submissions.length;
  const totalProblemsSolved = new Set(submissions.map((s) => s.problemId)).size;

  const averageTotalScore =
    submissionCount > 0
      ? roundOneDecimal(
          submissions.reduce((sum, s) => sum + s.totalScore, 0) /
            submissionCount
        )
      : 0;

  const averageBreakdown =
    submissionCount > 0
      ? {
          correctness: roundOneDecimal(
            submissions.reduce((sum, s) => sum + s.correctnessScore, 0) /
              submissionCount
          ),
          efficiency: roundOneDecimal(
            submissions.reduce((sum, s) => sum + s.efficiencyScore, 0) /
              submissionCount
          ),
          readability: roundOneDecimal(
            submissions.reduce((sum, s) => sum + s.readabilityScore, 0) /
              submissionCount
          ),
          edgeCase: roundOneDecimal(
            submissions.reduce((sum, s) => sum + s.edgeCaseScore, 0) /
              submissionCount
          ),
        }
      : {
          correctness: 0,
          efficiency: 0,
          readability: 0,
          edgeCase: 0,
        };

  const practiceStreak = computePracticeStreak(
    submissions.map((s) => s.createdAt)
  );

  const allTimestamps: number[] = [
    ...userSkills.map((s) => s.learnedAt.getTime()),
    ...submissions.map((s) => s.createdAt.getTime()),
  ];

  const lastUpdated =
    allTimestamps.length > 0
      ? new Date(Math.max(...allTimestamps)).toISOString()
      : new Date().toISOString();

  return NextResponse.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    subject: subjectName,
    verificationId: deriveVerificationId(user.id),
    issuedAt: new Date().toISOString(),
    stats: {
      totalProblemsSolved,
      totalSubmissions: submissionCount,
      averageTotalScore,
      averageBreakdown,
      practiceStreak,
      totalMasteredSkills: userSkills.length,
      checklistCount,
      suggestedCount,
    },
    topics,
    lastUpdated,
  });
}
