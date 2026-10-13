import { getSettings, watchSettings } from '@/cache/settingCache';
import type { Site } from '@/types/memoType';
import { getSite, SITE_ADAPTERS, type SiteAdapter } from '@/utils/site';
import { diffPosts, loadPosts } from './refreshLogic';
import { syncPostStats, updatePostList } from './update';

function createRefreshPoller(site: Site) {
    const adapter: SiteAdapter = SITE_ADAPTERS[site];

    let timer: number | null = null;
    let refreshing = false;
    let abortController: AbortController | null = null;
    let currentPosts: HTMLElement[] = [];
    let stopSettingsWatch: (() => void) | null = null;
    let previousEnabled = false;
    let previousInterval = 0;

    function scheduleNext() {
        if (timer !== null) {
            window.clearTimeout(timer);
            timer = null;
        }

        const settings = getSettings();

        if (!settings.siteRefreshEnabled[site]) return;

        const randomDelay = Math.floor(Math.random() * 1300) + 200; // 200~1500ms 랜덤 딜레이

        const delay = settings.refreshInterval + randomDelay;

        timer = window.setTimeout(() => {
            timer = null;
            refresh();
        }, delay);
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

            const result = diffPosts(currentPosts, newPosts, adapter);

            updatePostList(adapter, result);
            syncPostStats(adapter, newPosts);

            currentPosts = newPosts;
        } catch (error) {
            if ((error as Error).name !== 'AbortError') {
                console.error('[망호메모] 새로고침 실패', error);
            }
        } finally {
            refreshing = false;
            abortController = null;
            if (!controller.signal.aborted) scheduleNext();
        }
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
    }

    return { start, stop };
}

export function initRefresh() {
    const site = getSite();
    if (!site) return;

    const poller = createRefreshPoller(site);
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
    animation: mangho-top-in 0.36s ease-out;
}
`;
    document.head.appendChild(style);
}