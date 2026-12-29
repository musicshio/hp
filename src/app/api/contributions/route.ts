import type { Contributions } from "@/app/(main)/about/_components/web-engineer/grass";

const levels = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const;

const query = `{
  user(login: "musicshio") {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { weekday contributionLevel } }
      }
    }
  }
}`;

type Calendar = {
  totalContributions: number;
  weeks: { contributionDays: { weekday: number; contributionLevel: keyof typeof levels }[] }[];
};

async function fetchCalendar(token: string): Promise<Calendar> {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
  const { data, errors } = await response.json();
  const calendar = data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error(errors?.[0]?.message ?? "no contribution calendar");
  return calendar;
}

const unavailable = () =>
  new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });

export async function GET() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return unavailable();

  try {
    const { totalContributions, weeks } = await fetchCalendar(token);
    const days = weeks.flatMap((week) => week.contributionDays);
    const contributions: Contributions = {
      total: totalContributions,
      firstWeekday: days[0]?.weekday ?? 0,
      days: days.map((day) => levels[day.contributionLevel]),
    };
    // 成功したときだけ CDN に1日置く。失敗は残さない。
    return Response.json(contributions, {
      headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=86400" },
    });
  } catch (error) {
    console.error("contributions:", error);
    return unavailable();
  }
}
