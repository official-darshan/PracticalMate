import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [problems, userSkills] = await Promise.all([
      prisma.practiceProblem.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        include: {
          subject: { select: { name: true, slug: true } },
          submissions: {
            orderBy: { createdAt: "desc" },
            include: {
              suggestedSubTopic: {
                include: { topic: true },
              },
            },
          },
        },
      }),
      prisma.userSkill.findMany({
        where: { userId: user.id },
        select: { subTopicId: true },
      }),
    ]);

    const learnedSet = new Set(userSkills.map((s) => s.subTopicId));

    const items = problems.map((p) => {
      let targetSubTopics: string[] = [];
      try {
        const parsed = JSON.parse(p.targetSubTopicsJson);
        if (Array.isArray(parsed)) targetSubTopics = parsed.map(String);
      } catch {
        targetSubTopics = [];
      }

      const latest = p.submissions[0] ?? null;
      return {
        id: p.id,
        dateKey: p.dateKey,
        title: p.title,
        prompt: p.prompt,
        difficulty: p.difficulty,
        subjectName: p.subject.name,
        targetSubTopics,
        createdAt: p.createdAt.toISOString(),
        submissionCount: p.submissions.length,
        latestSubmission: latest
          ? {
              id: latest.id,
              fileName: latest.fileName,
              code: latest.code,
              totalScore: latest.totalScore,
              correctnessScore: latest.correctnessScore,
              efficiencyScore: latest.efficiencyScore,
              readabilityScore: latest.readabilityScore,
              edgeCaseScore: latest.edgeCaseScore,
              revisionNotes: latest.revisionNotes,
              suggestedSubTopicId: latest.suggestedSubTopicId,
              suggestedSubTopicName: latest.suggestedSubTopic?.name ?? null,
              suggestedTopicName: latest.suggestedSubTopic?.topic.name ?? null,
              suggestedSummary: latest.suggestedSummary,
              alreadyLearned: latest.suggestedSubTopicId
                ? learnedSet.has(latest.suggestedSubTopicId)
                : false,
              createdAt: latest.createdAt.toISOString(),
            }
          : null,
      };
    });

    const scoredItems = items.filter((i) => i.latestSubmission !== null);
    const averageScore =
      scoredItems.length > 0
        ? Number(
            (
              scoredItems.reduce(
                (acc, i) => acc + (i.latestSubmission?.totalScore ?? 0),
                0
              ) / scoredItems.length
            ).toFixed(1)
          )
        : 0;

    return NextResponse.json({
      items,
      stats: {
        totalProblems: items.length,
        solvedProblems: scoredItems.length,
        averageScore,
      },
    });
  } catch (error) {
    console.error("GET /api/practice/history error:", error);
    return NextResponse.json(
      { error: "Failed to load practice history." },
      { status: 500 }
    );
  }
}
