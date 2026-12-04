import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const PYTHON_CURRICULUM = [
  {
    name: "Data Types",
    order: 1,
    subTopics: ["int", "float", "str", "bool", "None"],
  },
  {
    name: "Control Flow",
    order: 2,
    subTopics: ["if/elif/else", "for loops", "while loops", "break/continue"],
  },
  {
    name: "Data Structures",
    order: 3,
    subTopics: ["list", "tuple", "dict", "set", "list comprehensions"],
  },
  {
    name: "Functions",
    order: 4,
    subTopics: [
      "def & return",
      "default & keyword args",
      "*args/**kwargs",
      "lambda",
      "scope",
    ],
  },
  {
    name: "Strings & Formatting",
    order: 5,
    subTopics: ["slicing", "string methods", "f-strings"],
  },
  {
    name: "Error Handling & Files",
    order: 6,
    subTopics: [
      "try/except/finally",
      "custom exceptions",
      "file I/O",
      "with statement",
    ],
  },
  {
    name: "OOP",
    order: 7,
    subTopics: [
      "classes & objects",
      "__init__",
      "inheritance",
      "dunder methods",
    ],
  },
];

async function main() {
  const python = await prisma.subject.upsert({
    where: { slug: "python" },
    update: {
      name: "Python",
      description:
        "Master Python fundamentals, data structures, functions, file handling, and object-oriented programming through daily practice.",
      isActive: true,
    },
    create: {
      slug: "python",
      name: "Python",
      description:
        "Master Python fundamentals, data structures, functions, file handling, and object-oriented programming through daily practice.",
      isActive: true,
    },
  });

  for (const topicData of PYTHON_CURRICULUM) {
    const topic = await prisma.topic.upsert({
      where: {
        subjectId_name: {
          subjectId: python.id,
          name: topicData.name,
        },
      },
      update: {
        order: topicData.order,
      },
      create: {
        subjectId: python.id,
        name: topicData.name,
        order: topicData.order,
      },
    });

    for (let i = 0; i < topicData.subTopics.length; i++) {
      const subTopicName = topicData.subTopics[i];
      await prisma.subTopic.upsert({
        where: {
          topicId_name: {
            topicId: topic.id,
            name: subTopicName,
          },
        },
        update: {
          order: i + 1,
        },
        create: {
          topicId: topic.id,
          name: subTopicName,
          order: i + 1,
        },
      });
    }
  }

  console.log("Seeded Python curriculum successfully.");
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
