import type { Site } from "@/types/memoType";

export function getSite() {
    const host = window.location.hostname
    if (host.includes('dcinside.com')) return 'dcinside'
    if (host.includes('arca.live')) return 'arca';
    return null;
}

export function getBoardName(): string {
    const site = getSite();

    if (site === 'dcinside') {
        const el = document.querySelector('.page_head h2 a');
        return el?.textContent?.trim() ?? '';
    }

    const el = document.querySelector<HTMLElement>('[data-channel-name]');
    return el?.dataset.channelName?.trim() ?? '';
}

export function getBoardId(): string {

    const site = getSite();
    if (site === 'dcinside') {
        const boardId = new URLSearchParams(location.search).get('id');

        return boardId ?? '';
    } else if (site === 'arca') {
        const segments = location.pathname.split('/').filter(Boolean);
        const bIndex = segments.indexOf('b');
        return bIndex !== -1 ? (segments[bIndex + 1] ?? '') : '';
    }

    return ''
}

export interface SiteAdapter {
    postSelector: string;
    getPostId: (post: HTMLElement) => string | null;
    isPinned?: (post: HTMLElement) => boolean
}

export const SITE_ADAPTERS: Record<Site, SiteAdapter> = {
    dcinside: {
        postSelector: '.ub-content',

        getPostId: (post) => {
            return post.dataset.no ?? null;
        },

        isPinned: (post) => {
            const num = post.querySelector('.gall_num')?.textContent?.trim();
            return !num || num === '-' || Number.isNaN(Number(num));
        },
    },

    arca: {
        postSelector: '.vrow.column',

        getPostId: (post) => {
            const id = post.querySelector<HTMLElement>('.vcol.col-id span');
            return id?.textContent?.trim() || null;
        },
    },
};