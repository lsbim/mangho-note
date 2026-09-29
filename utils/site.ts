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
    commentSelector: string;
    getPostId: (post: HTMLElement) => string | null;
    isPinned: (post: HTMLElement) => boolean

    isManghoPost?: (post: HTMLElement) => boolean;
}

export const SITE_ADAPTERS: Record<Site, SiteAdapter> = {
    dcinside: {
        postSelector: '.gall_list  .ub-content',
        commentSelector: '.comment_box .ub-content',

        getPostId: (post) => {
            return post.dataset.no ?? null;
        },

        isPinned: (post) => {
            const numText = post.querySelector('.gall_num')?.textContent?.trim();
            // 광고글인가?
            const isDash = !numText || numText === '-' || Number.isNaN(Number(numText));
            // 공지글인가?
            const isNoticeType = post.dataset.type === 'icon_notice';

            return isDash || isNoticeType;
        },

        isManghoPost: (post) => {
            const category = post.querySelector('.gall_subject')?.textContent?.trim();
            if (!category) return false;

            return category.includes('망호');
        },
    },

    arca: {
        postSelector: '.vrow.column',
        commentSelector: '.info-row.clearfix',

        getPostId: (post) => {
            const href = post.getAttribute('href');
            if (!href) return null;

            const [result] = href.split('?')
            if (!result) return null;

            return result;
        },

        isPinned: (post) => {
            // 공지글인가?
            const isNoticeType = post.classList.contains('notice');
            // 게시물 head가 아닌가
            const isNotHead = post.classList.contains('head');

            return isNoticeType || isNotHead;
        },

        isManghoPost: (post) => {
            const category = post.querySelector('.badge.text-bg-success')?.textContent?.trim();
            if (!category) return false;

            return category.includes('망호');
        },
    },
};