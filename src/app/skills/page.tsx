import { Suspense } from "react";
import SkillChecklist from "@/components/SkillChecklist";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function SkillsContent() {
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

    // If user hasn't completed skills setup yet, default all sub-topics to selected
    if (!user.skillsCompleted && checkedSubTopicIds.length === 0) {
      checkedSubTopicIds = subjects.flatMap((s) =>
        s.topics.flatMap((t) => t.subTopics.map((st) => st.id))
      );
    }
  } else {
    // Guest preview defaults all sub-topics to selected
    checkedSubTopicIds = subjects.flatMap((s) =>
      s.topics.flatMap((t) => t.subTopics.map((st) => st.id))
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <SkillChecklist
        subjects={subjects}
        initialCheckedIds={checkedSubTopicIds}
        isAuthenticated={Boolean(user)}
      />
    </div>
  );
}

export default function SkillsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-12 text-sm text-slate-500 dark:text-slate-400 sm:px-6 lg:px-8">
          Loading Skill Checklist...
        </div>
      }
    >
      <SkillsContent />
    </Suspense>
  );
}
