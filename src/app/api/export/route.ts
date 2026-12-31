import { NextResponse } from "next/server";
import { readDatabase } from "@/lib/storage";

export const dynamic = "force-dynamic";

function csvCell(value: string | number | boolean | null | undefined): string {
  const s = value === null || value === undefined ? "" : String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = (searchParams.get("format") || "json").toLowerCase();
    const db = await readDatabase();
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (format === "csv") {
      const rows: string[] = [
        ["Type", "Date", "Title/Topic", "Category/Difficulty", "Value/Score", "Status/Details"]
          .map(csvCell)
          .join(","),
      ];

      for (const s of db.studySessions) {
        rows.push(
          ["StudySession", s.date, s.topic, s.track, `${s.minutes} min`, "logged"]
            .map(csvCell)
            .join(",")
        );
      }
      for (const p of db.leetcodeProblems) {
        rows.push(
          [
            "LeetCode",
            p.solvedDate || p.createdAt.slice(0, 10),
            `#${p.number} ${p.title}`,
            p.difficulty,
            `${p.attempts} attempts`,
            p.accepted ? "Accepted" : "In Progress",
          ]
            .map(csvCell)
            .join(",")
        );
      }
      for (const a of db.assessmentResults) {
        rows.push(
          [
            "Assessment",
            a.createdAt.slice(0, 10),
            a.title,
            a.scope,
            `${a.accuracy}%`,
            `${a.score}/${a.total}`,
          ]
            .map(csvCell)
            .join(",")
        );
      }
      for (const sk of db.skills) {
        rows.push(
          [
            "Skill",
            sk.updatedAt.slice(0, 10),
            sk.name,
            sk.group,
            sk.proficiency,
            `${sk.revisionDates.length} revisions`,
          ]
            .map(csvCell)
            .join(",")
        );
      }

      return new NextResponse(rows.join("\n"), {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="2027-career-progress-${dateStamp}.csv"`,
        },
      });
    }

    return new NextResponse(JSON.stringify(db, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="2027-career-backup-${dateStamp}.json"`,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Export failed" },
      { status: 500 }
    );
  }
}
