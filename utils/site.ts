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

    titleSelector: string;
    statSelector: string;

    getPostId: (post: HTMLElement) => string | null;
    isPinned: (post: HTMLElement) => boolean

    isManghoPost?: (post: HTMLElement) => boolean;
}

export const SITE_ADAPTERS: Record<Site, SiteAdapter> = {
    dcinside: {
        postSelector: '.gall_list  .ub-content',
        commentSelector: '.comment_box .ub-content',

        titleSelector: '.gall_tit > a:not(.reply_numbox)',
        statSelector: '.gall_count, .gall_recommend, .reply_num', // 조회수, 추천수, 댓글수

        getPostId: (post) => { // 게시물목록 페이지 ?? 게시물페이지 하단목록 ?? null
            if (post.querySelector('.crt_icon')) return new URLSearchParams(location.search).get('no'); // 현재 보고 있는 게시물은 번호 칸이 아이콘이라 주소의 no 사용
            return post.dataset.no ?? post.querySelector('.gall_num')?.textContent?.trim() ?? null;
        },

        isPinned: (post) => {
            if (post.querySelector('.crt_icon')) return false;

            const numEl = post.querySelector('.gall_num');
            // 공지글인가?
            const isNoticeType =
                post.dataset.type === 'icon_notice' || // 게시물목록
                post.querySelector('.icon_notice') !== null; // 하단목록

            if (!numEl) return isNoticeType;

            const numText = numEl.textContent?.trim();
            // 광고글인가?
            const isDash = !numText || numText === '-' || Number.isNaN(Number(numText));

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

        titleSelector: '.vcol.col-title .title',
        statSelector: '.vcol.col-view, .vcol.col-rate, .comment-count', // 조회수, 추천수, 댓글수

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