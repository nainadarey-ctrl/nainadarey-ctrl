import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CONFIG_PATH = path.join(__dirname, "config.json");
const DATA_DIR = path.join(__dirname, "data");
const OUTPUT_PATH = path.join(DATA_DIR, "github.json");

const GRAPHQL_ENDPOINT = "https://api.github.com/graphql";

const QUERY = `
query ProfileStats($login: String!) {
  user(login: $login) {
    login
    followers {
      totalCount
    }
    repositories(
      first: 100
      ownerAffiliations: OWNER
      privacy: PUBLIC
      orderBy: { field: PUSHED_AT, direction: DESC }
    ) {
      totalCount
      nodes {
        name
        isFork
        stargazerCount
        languages(first: 20, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
    pullRequests(states: [OPEN, CLOSED, MERGED]) {
      totalCount
    }
    issues(states: [OPEN, CLOSED]) {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      restrictedContributionsCount
      totalPullRequestContributions
      totalIssueContributions
      totalRepositoryContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            color
          }
        }
      }
    }
  }
}
`;

function computeStreaks(days) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));

  // Longest streak
  let longest = 0;
  let longestStart = null;
  let longestEnd = null;
  let run = 0;
  let runStart = null;

  for (const day of sorted) {
    if (day.contributionCount > 0) {
      if (run === 0) runStart = day.date;
      run += 1;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      run = 0;
      runStart = null;
    }
  }

  // Current streak (counting backwards from latest active day if today is 0)
  let current = 0;
  let currentStart = null;
  let currentEnd = null;
  let idx = sorted.length - 1;

  if (idx >= 0 && sorted[idx].contributionCount === 0) {
    idx -= 1;
  }

  while (idx >= 0 && sorted[idx].contributionCount > 0) {
    if (current === 0) currentEnd = sorted[idx].date;
    currentStart = sorted[idx].date;
    current += 1;
    idx -= 1;
  }

  return {
    current: {
      count: current,
      start: currentStart,
      end: currentEnd,
    },
    longest: {
      count: longest,
      start: longestStart,
      end: longestEnd,
    },
  };
}

function aggregateLanguages(repos) {
  const totals = new Map();
  for (const repo of repos) {
    if (!repo || repo.isFork) continue;
    const edges = repo.languages?.edges ?? [];
    for (const edge of edges) {
      const name = edge?.node?.name;
      const size = Number(edge?.size ?? 0);
      const color = edge?.node?.color || "#06B6D4";
      if (!name || size <= 0) continue;
      const prev = totals.get(name) ?? { name, size: 0, color };
      prev.size += size;
      totals.set(name, prev);
    }
  }

  const totalSize = [...totals.values()].reduce((acc, item) => acc + item.size, 0);
  if (totalSize === 0) return [];

  return [...totals.values()]
    .sort((a, b) => b.size - a.size)
    .map((item) => ({
      name: item.name,
      color: item.color,
      size: item.size,
      percentage: Number(((item.size / totalSize) * 100).toFixed(2)),
    }));
}

function safeWrite(payload) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

async function fetchGitHubData() {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
  const username = config.username;
  const token = process.env.GITHUB_TOKEN?.trim();

  if (!token) {
    console.log(
      "GITHUB_TOKEN is not set. Skipping live GitHub GraphQL fetch; existing data will be reused if available."
    );
    return;
  }

  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": `${username}-profile-cards`,
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { login: username },
    }),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    console.error(
      `GitHub GraphQL request failed with HTTP ${response.status}: ${text.slice(0, 300)}`
    );
    process.exitCode = 1;
    return;
  }

  const json = await response.json();
  if (json.errors?.length) {
    console.error(
      "GitHub GraphQL returned errors:",
      json.errors.map((err) => err.message).join("; ")
    );
    process.exitCode = 1;
    return;
  }

  const user = json.data?.user;
  if (!user) {
    console.error(`GitHub user "${username}" was not found.`);
    process.exitCode = 1;
    return;
  }

  const repos = user.repositories?.nodes ?? [];
  const totalStars = repos.reduce((sum, repo) => sum + Number(repo?.stargazerCount ?? 0), 0);
  const cc = user.contributionsCollection;
  const calendar = cc?.contributionCalendar ?? { totalContributions: 0, weeks: [] };
  const weeks = (calendar.weeks ?? []).map((w) => ({
    days: (w.contributionDays ?? []).map((d) => ({
      date: d.date,
      count: Number(d.contributionCount ?? 0),
    })),
  }));
  const allDays = weeks.flatMap((w) => w.days.map((d) => ({
    date: d.date,
    contributionCount: d.count,
  })));

  const streaks = computeStreaks(allDays);
  const languages = aggregateLanguages(repos);
  const commits =
    Number(cc?.totalCommitContributions ?? 0) +
    Number(cc?.restrictedContributionsCount ?? 0);

  const payload = {
    source: "github-graphql",
    username: user.login,
    fetchedAt: new Date().toISOString(),
    stats: {
      commits,
      pullRequests: Number(user.pullRequests?.totalCount ?? 0),
      issues: Number(user.issues?.totalCount ?? 0),
      stars: totalStars,
      repositories: Number(user.repositories?.totalCount ?? repos.length),
      followers: Number(user.followers?.totalCount ?? 0),
    },
    contributions: {
      total: Number(calendar.totalContributions ?? 0),
      currentStreak: streaks.current,
      longestStreak: streaks.longest,
      weeks,
    },
    languages,
  };

  safeWrite(payload);
  console.log(
    `Saved GitHub data for ${user.login} to ${path.relative(ROOT, OUTPUT_PATH)} ` +
      `(${payload.contributions.total} contributions, ${payload.stats.repositories} repos, ` +
      `${languages.length} languages).`
  );
}

fetchGitHubData().catch((err) => {
  console.error("Unexpected error while fetching GitHub data:", err?.message || err);
  process.exitCode = 1;
});
