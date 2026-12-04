import { NextResponse } from "next/server";
import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb } from "pdf-lib";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PAGE_WIDTH = 841.89; // A4 Landscape
const PAGE_HEIGHT = 595.28;
const MARGIN_X = 48;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const BOTTOM_MARGIN = 58;

const COLORS = {
  bg: rgb(0.055, 0.067, 0.13),
  panel: rgb(0.095, 0.114, 0.2),
  panelBorder: rgb(0.24, 0.28, 0.45),
  outerBorder: rgb(0.388, 0.4, 0.945),
  innerBorder: rgb(0.22, 0.74, 0.97),
  white: rgb(0.97, 0.98, 0.99),
  muted: rgb(0.68, 0.74, 0.84),
  dim: rgb(0.48, 0.54, 0.66),
  indigo: rgb(0.55, 0.58, 0.98),
  cyan: rgb(0.32, 0.82, 0.98),
  emerald: rgb(0.25, 0.85, 0.62),
};

function sanitizePdfText(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2022/g, "*")
    .replace(/\u2192/g, "->")
    .replace(/\u2713|\u2714/g, "[x]")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, "");
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const safe = sanitizePdfText(text).trim();
  if (!safe) return [];

  const words = safe.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      // If a single word exceeds maxWidth, hard-break it cleanly
      if (font.widthOfTextAtSize(word, fontSize) > maxWidth) {
        let chunk = "";
        for (const ch of word) {
          const nextChunk = chunk + ch;
          if (font.widthOfTextAtSize(nextChunk, fontSize) <= maxWidth) {
            chunk = nextChunk;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = word;
      }
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}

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

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function drawPageFrame(page: PDFPage) {
  page.drawRectangle({
    x: 0,
    y: 0,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    color: COLORS.bg,
  });

  // Outer certificate border
  page.drawRectangle({
    x: 18,
    y: 18,
    width: PAGE_WIDTH - 36,
    height: PAGE_HEIGHT - 36,
    borderColor: COLORS.outerBorder,
    borderWidth: 2,
  });

  // Inner accent border
  page.drawRectangle({
    x: 25,
    y: 25,
    width: PAGE_WIDTH - 50,
    height: PAGE_HEIGHT - 50,
    borderColor: COLORS.innerBorder,
    borderWidth: 0.75,
    borderOpacity: 0.45,
  });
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
      topicName: string;
      topicOrder: number;
      subTopics: Array<{ name: string; source: "checklist" | "suggested" }>;
    }
  >();

  let subjectName = "Python";
  let checklistCount = 0;
  let suggestedCount = 0;

  for (const skill of userSkills) {
    const topic = skill.subTopic.topic;
    subjectName = topic.subject.name || "Python";
    const source: "checklist" | "suggested" =
      skill.source === "suggested" ? "suggested" : "checklist";
    if (source === "suggested") suggestedCount += 1;
    else checklistCount += 1;

    if (!topicMap.has(topic.id)) {
      topicMap.set(topic.id, {
        topicName: topic.name,
        topicOrder: topic.order,
        subTopics: [],
      });
    }
    topicMap.get(topic.id)!.subTopics.push({
      name: skill.subTopic.name,
      source,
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
  const avgCorrectness =
    submissionCount > 0
      ? roundOneDecimal(
          submissions.reduce((sum, s) => sum + s.correctnessScore, 0) /
            submissionCount
        )
      : 0;
  const avgEfficiency =
    submissionCount > 0
      ? roundOneDecimal(
          submissions.reduce((sum, s) => sum + s.efficiencyScore, 0) /
            submissionCount
        )
      : 0;
  const avgReadability =
    submissionCount > 0
      ? roundOneDecimal(
          submissions.reduce((sum, s) => sum + s.readabilityScore, 0) /
            submissionCount
        )
      : 0;
  const avgEdgeCase =
    submissionCount > 0
      ? roundOneDecimal(
          submissions.reduce((sum, s) => sum + s.edgeCaseScore, 0) /
            submissionCount
        )
      : 0;

  const practiceStreak = computePracticeStreak(
    submissions.map((s) => s.createdAt)
  );

  const allTimestamps = [
    ...userSkills.map((s) => s.learnedAt.getTime()),
    ...submissions.map((s) => s.createdAt.getTime()),
  ];
  const lastUpdatedDate =
    allTimestamps.length > 0 ? new Date(Math.max(...allTimestamps)) : new Date();
  const issuedDate = new Date();

  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`PraticalMate Skill Card - ${sanitizePdfText(user.name)}`);
  pdfDoc.setAuthor("PraticalMate");
  pdfDoc.setSubject(`${sanitizePdfText(subjectName)} Verified Skill Card`);

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fontSignature = await pdfDoc.embedFont(
    StandardFonts.TimesRomanBoldItalic
  );
  const verificationId = deriveVerificationId(user.id);

  let page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  drawPageFrame(page);

  let cursorY = PAGE_HEIGHT - 60;

  // Header Branding
  page.drawText("PRATICALMATE", {
    x: MARGIN_X,
    y: cursorY,
    size: 13,
    font: fontBold,
    color: COLORS.cyan,
  });

  const subjectBadgeText = sanitizePdfText(
    `SUBJECT / COURSE: ${subjectName.toUpperCase()}`
  );
  const subjectBadgeWidth = fontBold.widthOfTextAtSize(subjectBadgeText, 10) + 20;
  page.drawRectangle({
    x: PAGE_WIDTH - MARGIN_X - subjectBadgeWidth,
    y: cursorY - 5,
    width: subjectBadgeWidth,
    height: 22,
    color: COLORS.panel,
    borderColor: COLORS.indigo,
    borderWidth: 1,
  });
  page.drawText(subjectBadgeText, {
    x: PAGE_WIDTH - MARGIN_X - subjectBadgeWidth + 10,
    y: cursorY + 2,
    size: 10,
    font: fontBold,
    color: COLORS.indigo,
  });

  cursorY -= 24;
  page.drawText("PraticalMate Verified Skill Card", {
    x: MARGIN_X,
    y: cursorY,
    size: 23,
    font: fontBold,
    color: COLORS.white,
  });

  const dateLine = `Issued: ${formatDate(issuedDate)}  |  Last Updated: ${formatDate(lastUpdatedDate)}`;
  page.drawText(dateLine, {
    x: PAGE_WIDTH - MARGIN_X - fontRegular.widthOfTextAtSize(dateLine, 9.5),
    y: cursorY + 4,
    size: 9.5,
    font: fontRegular,
    color: COLORS.muted,
  });

  cursorY -= 16;
  page.drawLine({
    start: { x: MARGIN_X, y: cursorY },
    end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
    thickness: 1,
    color: COLORS.panelBorder,
  });

  // Recipient Section
  cursorY -= 22;
  page.drawText("AWARDED TO", {
    x: MARGIN_X,
    y: cursorY,
    size: 8.5,
    font: fontBold,
    color: COLORS.dim,
  });

  cursorY -= 20;
  page.drawText(sanitizePdfText(user.name), {
    x: MARGIN_X,
    y: cursorY,
    size: 20,
    font: fontBold,
    color: COLORS.white,
  });

  cursorY -= 15;
  page.drawText(sanitizePdfText(user.email), {
    x: MARGIN_X,
    y: cursorY,
    size: 10.5,
    font: fontRegular,
    color: COLORS.muted,
  });

  // Verified Stats Cards (4 boxes)
  cursorY -= 22;
  const statBoxGap = 12;
  const statBoxWidth = (CONTENT_WIDTH - statBoxGap * 3) / 4;
  const statBoxHeight = 56;
  const statsData = [
    {
      label: "PROBLEMS SOLVED",
      value: `${totalProblemsSolved}`,
      sub: `${submissionCount} total submissions`,
    },
    {
      label: "AVERAGE SCORE",
      value: `${averageTotalScore} / 10`,
      sub: "4-metric AI rubric",
    },
    {
      label: "PRACTICE STREAK",
      value: `${practiceStreak} ${practiceStreak === 1 ? "day" : "days"}`,
      sub: "Consecutive active days",
    },
    {
      label: "MASTERED SKILLS",
      value: `${userSkills.length}`,
      sub: `${checklistCount} checklist, ${suggestedCount} new`,
    },
  ];

  statsData.forEach((stat, idx) => {
    const boxX = MARGIN_X + idx * (statBoxWidth + statBoxGap);
    const boxY = cursorY - statBoxHeight;

    page.drawRectangle({
      x: boxX,
      y: boxY,
      width: statBoxWidth,
      height: statBoxHeight,
      color: COLORS.panel,
      borderColor: COLORS.panelBorder,
      borderWidth: 1,
    });

    page.drawText(stat.label, {
      x: boxX + 12,
      y: boxY + statBoxHeight - 16,
      size: 7.5,
      font: fontBold,
      color: COLORS.cyan,
    });

    page.drawText(stat.value, {
      x: boxX + 12,
      y: boxY + statBoxHeight - 35,
      size: 15,
      font: fontBold,
      color: COLORS.white,
    });

    page.drawText(stat.sub, {
      x: boxX + 12,
      y: boxY + 8,
      size: 8,
      font: fontRegular,
      color: COLORS.dim,
    });
  });

  cursorY -= statBoxHeight + 16;

  // Rubric Breakdown Bar
  const rubricText = `Rubric Averages:   Correctness ${avgCorrectness}/4   |   Efficiency ${avgEfficiency}/2   |   Readability ${avgReadability}/2   |   Edge Cases ${avgEdgeCase}/2`;
  page.drawText(rubricText, {
    x: MARGIN_X,
    y: cursorY,
    size: 9.5,
    font: fontRegular,
    color: COLORS.muted,
  });

  cursorY -= 16;
  page.drawLine({
    start: { x: MARGIN_X, y: cursorY },
    end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
    thickness: 1,
    color: COLORS.panelBorder,
  });

  // Mastered Topics & Sub-topics
  cursorY -= 20;
  page.drawText(
    sanitizePdfText(`TOPICS MASTERED - ${subjectName.toUpperCase()}`),
    {
      x: MARGIN_X,
      y: cursorY,
      size: 10.5,
      font: fontBold,
      color: COLORS.indigo,
    }
  );
  cursorY -= 16;

  const startContinuationPage = () => {
    page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    drawPageFrame(page);
    cursorY = PAGE_HEIGHT - 56;

    page.drawText("PRATICALMATE - VERIFIED SKILL CARD (CONTINUED)", {
      x: MARGIN_X,
      y: cursorY,
      size: 10,
      font: fontBold,
      color: COLORS.cyan,
    });

    const recipientRight = sanitizePdfText(user.name);
    page.drawText(recipientRight, {
      x: PAGE_WIDTH - MARGIN_X - fontBold.widthOfTextAtSize(recipientRight, 10),
      y: cursorY,
      size: 10,
      font: fontBold,
      color: COLORS.white,
    });

    cursorY -= 14;
    page.drawLine({
      start: { x: MARGIN_X, y: cursorY },
      end: { x: PAGE_WIDTH - MARGIN_X, y: cursorY },
      thickness: 0.75,
      color: COLORS.panelBorder,
    });
    cursorY -= 22;
  };

  if (topics.length === 0) {
    page.drawText(
      "No mastered sub-topics recorded yet. Complete your skill checklist in PraticalMate to populate this certificate.",
      {
        x: MARGIN_X,
        y: cursorY,
        size: 10.5,
        font: fontRegular,
        color: COLORS.muted,
      }
    );
  } else {
    for (const topic of topics) {
      const subTopicSummary = topic.subTopics
        .map((st) =>
          st.source === "suggested" ? `${st.name} [New]` : st.name
        )
        .join("   *   ");

      const topicLines = wrapText(
        `${topic.topicName} (${topic.subTopics.length})`,
        fontBold,
        10.5,
        CONTENT_WIDTH - 16
      );
      const subLines = wrapText(
        subTopicSummary,
        fontRegular,
        9.5,
        CONTENT_WIDTH - 24
      );

      const blockHeight =
        topicLines.length * 14 + subLines.length * 13 + 12;

      if (cursorY - blockHeight < BOTTOM_MARGIN) {
        startContinuationPage();
      }

      for (const line of topicLines) {
        page.drawText(line, {
          x: MARGIN_X,
          y: cursorY,
          size: 10.5,
          font: fontBold,
          color: COLORS.white,
        });
        cursorY -= 14;
      }

      for (const line of subLines) {
        page.drawText(line, {
          x: MARGIN_X + 12,
          y: cursorY,
          size: 9.5,
          font: fontRegular,
          color: COLORS.muted,
        });
        cursorY -= 13;
      }

      cursorY -= 8;
    }
  }

  // Official PraticalMate Digital Signature Block
  const signatureBlockHeight = 76;
  if (cursorY - signatureBlockHeight < BOTTOM_MARGIN + 10) {
    startContinuationPage();
  }

  const sigBoxY = Math.max(BOTTOM_MARGIN + 6, cursorY - signatureBlockHeight);
  page.drawRectangle({
    x: MARGIN_X,
    y: sigBoxY,
    width: CONTENT_WIDTH,
    height: 66,
    color: COLORS.panel,
    borderColor: COLORS.panelBorder,
    borderWidth: 1,
  });

  // Left: Stylized Signature Script & Mark
  page.drawText("PraticalMate", {
    x: MARGIN_X + 18,
    y: sigBoxY + 34,
    size: 20,
    font: fontSignature,
    color: COLORS.cyan,
  });

  // Signature underline flourish
  page.drawLine({
    start: { x: MARGIN_X + 18, y: sigBoxY + 28 },
    end: { x: MARGIN_X + 195, y: sigBoxY + 28 },
    thickness: 1.25,
    color: COLORS.indigo,
  });

  page.drawText("Official PraticalMate Digital Signature", {
    x: MARGIN_X + 18,
    y: sigBoxY + 13,
    size: 8.5,
    font: fontBold,
    color: COLORS.white,
  });

  // Right: Verification ID & Dates
  const verifText = `Verification ID: ${verificationId}`;
  page.drawText(verifText, {
    x:
      PAGE_WIDTH -
      MARGIN_X -
      18 -
      fontBold.widthOfTextAtSize(verifText, 9.5),
    y: sigBoxY + 40,
    size: 9.5,
    font: fontBold,
    color: COLORS.emerald,
  });

  const sigDateLine = `Issued: ${formatDate(issuedDate)}  |  Updated: ${formatDate(lastUpdatedDate)}`;
  page.drawText(sigDateLine, {
    x:
      PAGE_WIDTH -
      MARGIN_X -
      18 -
      fontRegular.widthOfTextAtSize(sigDateLine, 8.5),
    y: sigBoxY + 24,
    size: 8.5,
    font: fontRegular,
    color: COLORS.muted,
  });

  const sigSubLine = "Verified Practical Coding & AI Evaluation Credential";
  page.drawText(sigSubLine, {
    x:
      PAGE_WIDTH -
      MARGIN_X -
      18 -
      fontRegular.widthOfTextAtSize(sigSubLine, 8),
    y: sigBoxY + 11,
    size: 8,
    font: fontRegular,
    color: COLORS.dim,
  });

  // Footers across all pages
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  pages.forEach((p, idx) => {
    const footerLeft =
      "Verified by PraticalMate  |  Daily Critical-Thinking Practice & AI Evaluation";
    const footerRight = `Page ${idx + 1} of ${totalPages}`;

    p.drawText(footerLeft, {
      x: MARGIN_X,
      y: 34,
      size: 8.5,
      font: fontRegular,
      color: COLORS.dim,
    });

    p.drawText(footerRight, {
      x: PAGE_WIDTH - MARGIN_X - fontRegular.widthOfTextAtSize(footerRight, 8.5),
      y: 34,
      size: 8.5,
      font: fontRegular,
      color: COLORS.dim,
    });
  });

  const pdfBytes = await pdfDoc.save();

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="praticalmate-skill-card.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
