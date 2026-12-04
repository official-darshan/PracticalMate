import { PrismaClient } from "@prisma/client";
import { LEGACY_SUBTOPIC_MAPPING, PYTHON_KB_TOPICS } from "./python-kb";

const prisma = new PrismaClient();

async function main() {
  const python = await prisma.subject.upsert({
    where: { slug: "python" },
    update: {
      name: "Python",
      description:
        "Comprehensive Python 3.12 Knowledge Base covering 33 structured topics from setup and core collections to async networking, testing, security, and capstone projects.",
      isActive: true,
    },
    create: {
      slug: "python",
      name: "Python",
      description:
        "Comprehensive Python 3.12 Knowledge Base covering 33 structured topics from setup and core collections to async networking, testing, security, and capstone projects.",
      isActive: true,
    },
  });

  // Upsert all 33 Knowledge Base Topics and their SubTopics
  const kbSubTopicLookup = new Map<string, string>(); // `${topicName}::${subTopicName}` -> id
  const kbTopicIds = new Set<string>();
  const kbSubTopicIds = new Set<string>();

  for (const topicData of PYTHON_KB_TOPICS) {
    const topic = await prisma.topic.upsert({
      where: {
        subjectId_name: {
          subjectId: python.id,
          name: topicData.name,
        },
      },
      update: {
        order: topicData.order,
        summary: topicData.summary,
        learningObjectives: topicData.learningObjectives,
        prerequisites: topicData.prerequisites,
      },
      create: {
        subjectId: python.id,
        name: topicData.name,
        order: topicData.order,
        summary: topicData.summary,
        learningObjectives: topicData.learningObjectives,
        prerequisites: topicData.prerequisites,
      },
    });
    kbTopicIds.add(topic.id);

    for (const subData of topicData.subTopics) {
      const subTopic = await prisma.subTopic.upsert({
        where: {
          topicId_name: {
            topicId: topic.id,
            name: subData.name,
          },
        },
        update: {
          code: subData.code,
          order: subData.order,
          summary: subData.summary,
          exampleCode: subData.exampleCode,
          commonMistakes: subData.commonMistakes,
          bestPractices: subData.bestPractices,
          difficulty: subData.difficulty,
          estimatedTime: subData.estimatedTime,
          prerequisites: subData.prerequisites ?? null,
        },
        create: {
          topicId: topic.id,
          code: subData.code,
          name: subData.name,
          order: subData.order,
          summary: subData.summary,
          exampleCode: subData.exampleCode,
          commonMistakes: subData.commonMistakes,
          bestPractices: subData.bestPractices,
          difficulty: subData.difficulty,
          estimatedTime: subData.estimatedTime,
          prerequisites: subData.prerequisites ?? null,
        },
      });
      kbSubTopicIds.add(subTopic.id);
      kbSubTopicLookup.set(`${topicData.name}::${subData.name}`, subTopic.id);
    }
  }

  // Migrate any existing UserSkills & Submissions from legacy subtopics safely
  const obsoleteSubTopics = await prisma.subTopic.findMany({
    where: {
      topic: { subjectId: python.id },
      id: { notIn: Array.from(kbSubTopicIds) },
    },
    select: { id: true, name: true },
  });

  if (obsoleteSubTopics.length > 0) {
    for (const oldSub of obsoleteSubTopics) {
      const mapping = LEGACY_SUBTOPIC_MAPPING[oldSub.name];
      const targetId = mapping
        ? kbSubTopicLookup.get(`${mapping.topicName}::${mapping.subTopicName}`)
        : undefined;

      if (targetId) {
        const legacySkills = await prisma.userSkill.findMany({
          where: { subTopicId: oldSub.id },
        });
        for (const skill of legacySkills) {
          await prisma.userSkill.upsert({
            where: {
              userId_subTopicId: {
                userId: skill.userId,
                subTopicId: targetId,
              },
            },
            update: {},
            create: {
              userId: skill.userId,
              subTopicId: targetId,
              learnedAt: skill.learnedAt,
              source: skill.source,
            },
          });
        }

        await prisma.submission.updateMany({
          where: { suggestedSubTopicId: oldSub.id },
          data: { suggestedSubTopicId: targetId },
        });
      }

      await prisma.userSkill.deleteMany({ where: { subTopicId: oldSub.id } });
    }

    await prisma.subTopic.deleteMany({
      where: { id: { in: obsoleteSubTopics.map((s) => s.id) } },
    });
  }

  // Remove obsolete legacy topics that have no remaining subtopics
  await prisma.topic.deleteMany({
    where: {
      subjectId: python.id,
      id: { notIn: Array.from(kbTopicIds) },
    },
  });

  const topicCount = await prisma.topic.count({ where: { subjectId: python.id } });
  const subTopicCount = await prisma.subTopic.count({
    where: { topic: { subjectId: python.id } },
  });
  console.log(
    `Seeded Python Knowledge Base successfully (${topicCount} topics, ${subTopicCount} sub-topics).`
  );
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
