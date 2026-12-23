import { getSettings, watchSettings } from '@/cache/settingCache';
import { MIN_REFRESH_INTERVAL } from '@/storage/settingStorage';
import type { Site } from '@/types/memoType';
import { getSite, SITE_ADAPTERS, type SiteAdapter } from '@/utils/site';
import type { ContentScriptContext } from 'wxt/utils/content-script-context';
import { diffPosts, loadPosts } from './refreshLogic';
import { syncPostStats, updatePostList } from './update';

const MAX_BACKOFF_INTERVAL = 60_000; // 통신에 연달아 실패할 때 주기를 늘리는 상한

function createRefreshPoller(site: Site, ctx: ContentScriptContext) {
    const adapter: SiteAdapter = SITE_ADAPTERS[site];

    let timer: number | null = null;
    let refreshing = false;
    let abortController: AbortController | null = null;
    let currentPosts: HTMLElement[] = [];
    let stopSettingsWatch: (() => void) | null = null;
    let previousEnabled = false;
    let previousInterval = 0;
    let failures = 0;

    function scheduleNext() {
        if (timer !== null) {
            window.clearTimeout(timer);
            timer = null;
        }

        if (document.hidden) return; // 숨은 탭 기능 미적용

        const settings = getSettings();

        if (!settings.siteRefreshEnabled[site]) return;

        const randomDelay = Math.floor(Math.random() * 1300) + 200; // 200~1500ms 랜덤 딜레이

        const delay = Math.max(settings.refreshInterval, MIN_REFRESH_INTERVAL)

        const interval = Math.min(
            delay * 2 ** failures,
            Math.max(delay, MAX_BACKOFF_INTERVAL),
        );

        timer = ctx.setTimeout(() => {
            timer = null;
            refresh();
        }, interval + randomDelay);
    }

    async function refresh() {
        if (refreshing) return;

        refreshing = true;
        const controller = new AbortController();
        abortController = controller;

        try {
            const newDocument = await loadPosts(abortController.signal);

            const newPosts = Array.from(
                newDocument.querySelectorAll<HTMLElement>(adapter.postSelector),
            );

            if (newPosts.every((post) => adapter.isPinned(post))) {
                throw new Error('갱신된 목록에 게시물이 없습니다.');
            }

            const result = diffPosts(currentPosts, newPosts, adapter);

            updatePostList(adapter, result, newPosts);
            syncPostStats(adapter, newPosts);

            currentPosts = newPosts;
            failures = 0;
        } catch (error) {
            if ((error as Error).name !== 'AbortError') {
                failures++;
                console.error('[망호노트] 새로고침에 실패했습니다.', error);
            }
        } finally {
            refreshing = false;
            abortController = null;
            if (!controller.signal.aborted) scheduleNext();
        }
    }

    // 실패로 주기가 늘어난 동안은 바로 갱신하지 않음 (탭을 오갈 때마다 요청하면 백오프가 소용x)
    function onVisibilityChange() {
        if (!document.hidden && failures === 0 && getSettings().siteRefreshEnabled[site]) refresh();
        else scheduleNext();
    }

    async function start() {
        injectRefreshAnimationStyle();
        currentPosts = Array.from(
            document.querySelectorAll<HTMLElement>(adapter.postSelector),
        );

        stopSettingsWatch = watchSettings((next) => {
            const enabled = next.siteRefreshEnabled[site];
            const interval = next.refreshInterval;
            if (enabled !== previousEnabled || interval !== previousInterval) {
                previousEnabled = enabled;
                previousInterval = interval;
                scheduleNext();
            }
        });

        previousEnabled = getSettings().siteRefreshEnabled[site];
        previousInterval = getSettings().refreshInterval;
        scheduleNext();
        document.addEventListener('visibilitychange', onVisibilityChange);
    }

    function stop() {
        if (timer !== null) {
            window.clearTimeout(timer);
            timer = null;
        }

        abortController?.abort();
        abortController = null;

        stopSettingsWatch?.();
        stopSettingsWatch = null;
        document.removeEventListener('visibilitychange', onVisibilityChange);
    }

    return { start, stop };
}

const DC_BOARD_PAGE = /\/board\/(view|lists)/;
const ARCA_WRITE_EDIT_PAGE = /\/(write|edit)/;

export function initRefresh(ctx: ContentScriptContext) {
    const site = getSite();
    if (!site) return;

    // poller 시작 전 게시글 작성/수정 페이지 등 새로고침할 일 없는 페이지 감지하여 제외
    const pathname = location.pathname;

    const isRefreshPage = site === 'dcinside'
        ? DC_BOARD_PAGE.test(pathname)
        : !ARCA_WRITE_EDIT_PAGE.test(pathname);

    if (!isRefreshPage) return;

    const poller = createRefreshPoller(site, ctx);
    poller.start();

    return () => {
        poller.stop();
    };
}

let injected = false;

function injectRefreshAnimationStyle() {
    if (injected || document.getElementById('mangho-refresh-style')) return;
    injected = true;

    const style = document.createElement('style');
    style.id = 'mangho-refresh-style';
    style.textContent = `
@keyframes mangho-top-in {
    from { transform: translateY(-10px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
}
.mangho-new-post {
    animation: mangho-top-in 0.36s ease-out backwards;
}
@media (prefers-reduced-motion: reduce) {
    .mangho-new-post { animation: none; }
}
`;
    document.head.appendChild(style);
}