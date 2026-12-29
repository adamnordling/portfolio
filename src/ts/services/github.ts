import { currentLanguage, translateAttributes } from '../core/i18n';
import { qs } from '../utils/dom';
import { escapeHTML, sanitizeGithubUrl } from '../utils/security';

interface CommitItem {
    commit: {
        message: string;
        author: { date: string };
    };
    repository: { name: string };
    html_url: string;
    sha: string;
}

interface GitHubRepoItem {
    name: string;
    pushed_at: string;
    owner: { login: string };
}

interface GitHubDirectCommit {
    sha: string;
    html_url: string;
    commit: {
        message: string;
        author: { date: string };
    };
}

interface GitHubUserResponse {
    public_repos?: number;
}

interface GitHubSearchCommitResponse {
    total_count?: number;
}

interface Activity {
    /** The newest commits, as listed. */
    commits: CommitItem[];
    /** Dates of every fetched commit, so "today" is counted when shown rather than when saved. */
    dates: string[];
    totalCommits: number;
    totalRepos: number;
    /** Which repos were last pushed when. Unchanged means there are no new commits. */
    signature: string;
    checkedAt: number;
    fullAt: number;
}

const GITHUB_USERNAME = 'adamnordling';
/** Every public commit, newest first. The profile only shows how many there were per day. */
const COMMITS_URL = `https://github.com/search?q=author%3A${GITHUB_USERNAME}&type=commits&s=author-date&o=desc`;
const API = 'https://api.github.com';
const CACHE_KEY = `gh_activity_${GITHUB_USERNAME}`;
const COMMITS_SHOWN = 10;
/** How often to ask whether anything was pushed (one request). */
const CHECK_INTERVAL_MS = 10 * 60 * 1000;
/** Refetch everything this often anyway: totals lag behind pushes, and deletions are not pushes. */
const FULL_REFRESH_MS = 60 * 60 * 1000;
/** A request that hangs would otherwise leave "Connecting to GitHub..." on screen for minutes. */
const REQUEST_TIMEOUT_MS = 10 * 1000;

let renderedHtml = '';

function readCache(): Activity | null {
    try {
        // Keys from the earlier cache format would otherwise linger in the browser
        for (const key of ['commits', 'stats', 'time']) localStorage.removeItem(`gh_${key}_${GITHUB_USERNAME}`);

        const cached = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null') as Partial<Activity> | null;
        return Array.isArray(cached?.commits) && Array.isArray(cached.dates) ? (cached as Activity) : null;
    } catch {
        return null;
    }
}

function writeCache(activity: Activity): void {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(activity));
    } catch {
        // Full or blocked storage only costs the next visit a refetch
    }
}

async function request(path: string): Promise<Response> {
    return fetch(`${API}${path}`, {
        headers: { Accept: 'application/vnd.github+json' },
        // Still asks GitHub every time, but an unchanged answer comes back empty
        cache: 'no-cache',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
}

/** Resolves to `undefined` on any failure, for figures that can fall back to their last value. */
async function requestOptional<T>(path: string): Promise<T | undefined> {
    try {
        const res = await request(path);
        return res.ok ? ((await res.json()) as T) : undefined;
    } catch {
        return undefined;
    }
}

async function fetchCommits({ owner, name, pushed_at }: GitHubRepoItem): Promise<CommitItem[]> {
    // Only a repo pushed today adds to today's count. The others just need enough for the list
    const perPage = (isToday(pushed_at) ? 100 : COMMITS_SHOWN).toString();
    const res = await request(`/repos/${owner.login}/${name}/commits?author=${GITHUB_USERNAME}&per_page=${perPage}`);
    if (res.status === 409) return []; // Empty repository
    if (!res.ok) throw new Error(`GitHub commits request failed (${res.status.toString()})`);

    const commits = (await res.json()) as GitHubDirectCommit[];
    return commits.map(c => ({
        commit: { message: c.commit.message, author: { date: c.commit.author.date } },
        repository: { name },
        html_url: c.html_url,
        sha: c.sha
    }));
}

/** Makes one request when nothing has changed, and a handful when something has. */
async function refresh(cached: Activity | null): Promise<Activity> {
    const res = await request(`/users/${GITHUB_USERNAME}/repos?sort=pushed&direction=desc&per_page=10`);
    if (!res.ok) throw new Error(`GitHub repository request failed (${res.status.toString()})`);

    const repos = (await res.json()) as GitHubRepoItem[];
    const signature = repos.map(repo => `${repo.name}@${repo.pushed_at}`).join('|');
    const now = Date.now();

    if (cached && cached.signature === signature && now - cached.fullAt < FULL_REFRESH_MS) {
        return { ...cached, checkedAt: now };
    }

    // The three latest, plus any other pushed today so the count stays complete
    const active = repos.filter((repo, index) => index < 3 || isToday(repo.pushed_at));
    const [results, user, search] = await Promise.all([
        Promise.allSettled(active.map(fetchCommits)),
        requestOptional<GitHubUserResponse>(`/users/${GITHUB_USERNAME}`),
        requestOptional<GitHubSearchCommitResponse>(`/search/commits?q=author:${GITHUB_USERNAME}&per_page=1`)
    ]);

    const newestFirst = (): CommitItem[] =>
        results
            .flatMap(result => (result.status === 'fulfilled' ? result.value : []))
            .sort((a, b) => Date.parse(b.commit.author.date) - Date.parse(a.commit.author.date));
    let commits = newestFirst();

    // A repo pushed before those can still have newer commits than the last one listed
    for (const repo of repos.filter(repo => !active.includes(repo))) {
        const last = commits[COMMITS_SHOWN - 1];
        if (last && Date.parse(repo.pushed_at) <= Date.parse(last.commit.author.date)) break;
        if (results.some(result => result.status === 'rejected')) break;
        results.push(...(await Promise.allSettled([fetchCommits(repo)])));
        commits = newestFirst();
    }

    // A complete saved copy beats a partial new one, but on a first visit some commits beat none
    const failure = results.find(result => result.status === 'rejected');
    if (failure && (cached || results.every(result => result.status === 'rejected'))) {
        throw new Error('GitHub commits request failed', { cause: failure.reason });
    }

    return {
        commits: commits.slice(0, COMMITS_SHOWN),
        dates: commits.map(c => c.commit.author.date),
        totalCommits: search?.total_count ?? cached?.totalCommits ?? 0,
        totalRepos: user?.public_repos ?? cached?.totalRepos ?? 0,
        signature,
        checkedAt: now,
        // A missing figure or repo makes the next check fetch everything again
        fullAt: user && search && !failure ? now : 0
    };
}

function isToday(dateString: string): boolean {
    const d = new Date(dateString);
    const now = new Date();
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

function timeAgo(dateString: string): string {
    const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
    const intervals = [
        { labelEn: 'y ago', labelSv: 'år sedan', secs: 31536000 },
        { labelEn: 'mo ago', labelSv: 'mån sedan', secs: 2592000 },
        { labelEn: 'd ago', labelSv: 'd sedan', secs: 86400 },
        { labelEn: 'h ago', labelSv: 'h sedan', secs: 3600 },
        { labelEn: 'm ago', labelSv: 'm sedan', secs: 60 }
    ];

    for (const i of intervals) {
        const count = Math.floor(seconds / i.secs);
        if (count >= 1) {
            return `
                <span lang="en">${count.toString()}${i.labelEn}</span>
                <span lang="sv">${count.toString()} ${i.labelSv}</span>
            `;
        }
    }

    return `
        <span lang="en">just now</span>
        <span lang="sv">just nu</span>
    `;
}

function renderActivity({ commits, dates, totalCommits, totalRepos }: Activity): void {
    const activityFeed = qs('#activity-feed');
    if (!activityFeed) return;

    const stats = { today: dates.filter(isToday).length, totalCommits, totalRepos };
    const statsBarHtml = `
        <div class="activity-stats-bar">
            <div class="stat-pill ${stats.today > 0 ? 'highlight-today' : ''}" title="Commits pushed today" data-sv-title="Commits pushade idag">
                ${stats.today > 0 ? '<span class="stat-pulse-dot"></span>' : ''}
                <span class="stat-num">${stats.today.toString()}</span>
                <small>
                    <span lang="en">TODAY</span>
                    <span lang="sv">IDAG</span>
                </small>
            </div>

            <div class="stat-pill" title="Total public commits" data-sv-title="Publika commits totalt">
                <svg class="stat-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                </svg>
                <span class="stat-num">${stats.totalCommits > 0 ? stats.totalCommits.toString() : '–'}</span>
                <small>
                    <span lang="en">TOTAL</span>
                    <span lang="sv">TOTALT</span>
                </small>
            </div>

            <div class="stat-pill" title="Public repositories" data-sv-title="Publika repon">
                <svg class="stat-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
                </svg>
                <span class="stat-num">${stats.totalRepos > 0 ? stats.totalRepos.toString() : '–'}</span>
                <small>
                    <span lang="en">REPOS</span>
                    <span lang="sv">REPOS</span>
                </small>
            </div>
        </div>
    `;

    const commitsHtml = commits
        .map((item, index) => {
            const rawMsg = item.commit.message || 'Code commit';
            const commitMessage = escapeHTML((rawMsg.split('\n')[0] ?? '').trim());
            const repoName = escapeHTML(item.repository.name);
            const commitUrl = sanitizeGithubUrl(item.html_url, `https://github.com/${GITHUB_USERNAME}`);
            const commitDate = item.commit.author.date || new Date().toISOString();
            const rawSha = item.sha ? item.sha.substring(0, 7) : '';
            const shortSha = escapeHTML(rawSha);

            return `
                <a href="${commitUrl}" target="_blank" rel="noopener noreferrer" class="activity-item" style="--row: ${(index + 1).toString()}">
                    <div class="activity-node" aria-hidden="true"></div>
                    <div class="activity-body">
                        <div class="activity-title">${commitMessage} <span style="font-size: 0.75rem; color: var(--accent);">↗</span><span class="sr-only"><span lang="en"> (opens in new tab)</span><span lang="sv"> (öppnas i ny flik)</span></span></div>
                        <div class="activity-meta">
                            <div class="activity-desc">
                                <span>${repoName}</span>
                                ${shortSha.length > 0 ? `<span>· <code>${shortSha}</code></span>` : ''}
                            </div>
                            <div class="activity-time">${timeAgo(commitDate)}</div>
                        </div>
                    </div>
                </a>
            `;
        })
        .join('');

    const emptyHtml = `
        <div class="activity-skeleton">
            <span lang="en">No recent public commits found.</span>
            <span lang="sv">Inga nyliga offentliga commits hittades.</span>
        </div>
    `;
    const moreHtml = `
        <a href="${escapeHTML(COMMITS_URL)}" target="_blank" rel="noopener noreferrer" class="activity-more" style="--row: ${(commits.length + 1).toString()}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path>
                <path d="M9 18c-4.51 2-5-2-7-2"></path>
            </svg>
            <span lang="en">See all on GitHub ↗</span><span lang="sv">Se allt på GitHub ↗</span><span class="sr-only"><span lang="en"> (opens in new tab)</span><span lang="sv"> (öppnas i ny flik)</span></span>
        </a>
    `;
    const html = statsBarHtml + (commitsHtml || emptyHtml) + moreHtml;

    // Redrawing identical content would only cause a flicker
    if (html === renderedHtml) return;
    const isFirst = renderedHtml === '';
    renderedHtml = html;
    // A later update must not fade everything in again
    activityFeed.classList.remove('is-arriving');
    activityFeed.innerHTML = html;
    translateAttributes(currentLanguage(), activityFeed);
    if (isFirst) fadeInOnceSeen(activityFeed);
}

/** The rows fade in down the line, but only once in view: they are often ready before the visitor gets there. */
function fadeInOnceSeen(activityFeed: HTMLElement): void {
    if (!('IntersectionObserver' in window)) return;

    activityFeed.classList.add('is-waiting');
    const observer = new IntersectionObserver(
        entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            observer.disconnect();
            activityFeed.classList.replace('is-waiting', 'is-arriving');
        },
        // Past the heading, so the first rows are not missed
        { rootMargin: '0px 0px -120px' }
    );
    observer.observe(activityFeed.closest('.section-activity') ?? activityFeed);
}

/** Shows the saved activity at once, then updates it only if GitHub has something new. */
export async function loadGitHubActivity(): Promise<void> {
    let cached = readCache();
    if (cached) {
        try {
            renderActivity(cached);
            if (Date.now() - cached.checkedAt < CHECK_INTERVAL_MS) return;
        } catch {
            // A damaged copy would fail on every visit, so a new one replaces it
            cached = null;
        }
    }

    try {
        const activity = await refresh(cached);
        writeCache(activity);
        renderActivity(activity);
    } catch (err: unknown) {
        // Offline or rate limited: the saved copy stays on screen
        console.warn('⚡ [GitHub API]', err);
        const activityFeed = qs('#activity-feed');
        if (!cached && activityFeed) {
            activityFeed.innerHTML = `
                <div class="activity-skeleton">
                    <span lang="en">GitHub activity temporarily unavailable.</span>
                    <span lang="sv">GitHub-aktivitet tillfälligt otillgänglig.</span>
                </div>
            `;
        }
    }
}
