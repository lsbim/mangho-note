import type { SiteAdapter } from "@/utils/site";

export interface PostDiff {
    newPosts: HTMLElement[];
    deletedPostIds: string[];
}

// 현재 페이지를 다시 요청해서 최신 HTML을 Document로 반환
export async function loadPosts(signal?: AbortSignal): Promise<Document> {
    const response = await fetch(location.href, {
        cache: 'no-store',
        signal,
    });

    if (!response.ok) {
        throw new Error(`[망호메모]게시물 목록 요청 실패: ${response.status}`);
    }

    const html = await response.text();

    return new DOMParser().parseFromString(html, 'text/html');
}

// 기존 목록과 새 목록을 비교하여 신규/삭제 게시물 가려내기
export function diffPosts(
    oldPosts: HTMLElement[],
    newPosts: HTMLElement[],
    adapter: SiteAdapter,
): PostDiff {
    // 기준은 게시물번호
    const oldIds = new Set(
        oldPosts.map(adapter.getPostId).filter((id): id is string => Boolean(id)),
    );

    const newIds = new Set(
        newPosts.map(adapter.getPostId).filter((id): id is string => Boolean(id)),
    );

    const added = newPosts.filter((post) => {
        const id = adapter.getPostId(post);
        return id !== null && !oldIds.has(id);
    });

    const deleted = [...oldIds].filter((id) => !newIds.has(id));

    return {
        newPosts: added,
        deletedPostIds: deleted,
    };
}

// 새로 등장한 게시물에 순차 등장 애니메이션 적용
export function animateNewPosts(posts: HTMLElement[]) {
    posts.forEach((post, index) => {
        post.classList.add('mangho-new-post');
        post.style.animationDelay = `${index * 50}ms`;
    });
}