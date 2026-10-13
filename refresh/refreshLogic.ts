import type { SiteAdapter } from "@/utils/site";

export interface PostDiff {
    newPosts: HTMLElement[];
    tailPosts: HTMLElement[]; // 삭제로 밀려 올라온 다음 페이지 게시글
    deletedPostIds: string[];
}

// 현재 페이지를 다시 요청해서 최신 HTML을 Document로 반환
export async function loadPosts(signal?: AbortSignal): Promise<Document> {
    const timeout = new AbortController();
    const timer = window.setTimeout(
        () => timeout.abort(new DOMException('요청 시간 초과', 'TimeoutError')),
        15_000,
    );

    try {
        const response = await fetch(location.href, {
            cache: 'no-store',
            signal: signal ? AbortSignal.any([signal, timeout.signal]) : timeout.signal,
        });

        if (!response.ok) {
            throw new Error(`[망호메모]게시물 목록 요청 실패: ${response.status}`);
        }

        const html = await response.text();

        return new DOMParser().parseFromString(html, 'text/html');
    } finally {
        window.clearTimeout(timer);
    }
}

// 기존 목록과 새 목록을 비교하여 신규/삭제 게시물 가려내기
export function diffPosts(
    oldPosts: HTMLElement[],
    newPosts: HTMLElement[],
    adapter: SiteAdapter,
): PostDiff {

    const oldNormalPosts = oldPosts.filter(
        (post) => !adapter.isPinned?.(post),
    );

    const newNormalPosts = newPosts.filter(
        (post) => !adapter.isPinned?.(post),
    );

    /*
    갱신 기준
    디시인사이드: 게시물번호
    아카라이브: URL 패스파라미터 
    */
    const oldIds = new Set(
        oldNormalPosts.map(adapter.getPostId).filter((id): id is string => Boolean(id)),
    );

    const newIds = new Set(
        newNormalPosts.map(adapter.getPostId).filter((id): id is string => Boolean(id)),
    );

    const added = newNormalPosts.filter((post) => {
        const id = adapter.getPostId(post);
        return id !== null && !oldIds.has(id);
    });

    const firstKeptIndex = newNormalPosts.findIndex((post) => {
        const id = adapter.getPostId(post);
        return id !== null && oldIds.has(id);
    });

    const isTail = (post: HTMLElement) =>
        firstKeptIndex !== -1 && newNormalPosts.indexOf(post) > firstKeptIndex;

    const deleted = [...oldIds].filter((id) => !newIds.has(id));

    return {
        newPosts: added.filter((post) => !isTail(post)),
        tailPosts: added.filter(isTail),
        deletedPostIds: deleted,
    };
}

// 새로 등장한 게시물에 순차 등장 애니메이션 적용
export function animateNewPosts(posts: HTMLElement[]) {
    const step = Math.min(50, 500 / Math.max(posts.length - 1, 1));

    posts.forEach((post, index) => {
        post.classList.add('mangho-new-post');
        post.style.animationDelay = `${index * step}ms`;
    });
}