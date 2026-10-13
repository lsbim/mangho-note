import type { SiteAdapter } from '@/utils/site';
import type { PostDiff } from './refreshLogic';
import { animateNewPosts } from './refreshLogic';


export function updatePostList(adapter: SiteAdapter, diff: PostDiff) {
    const currentPosts = Array.from(
        document.querySelectorAll<HTMLElement>(adapter.postSelector),
    );

    const parent = currentPosts[0]?.parentElement;
    if (!parent) return;

    // 삭제된 게시물 제거 + 남은 목록도 구하기
    const deletedSet = new Set(diff.deletedPostIds);
    const remainingPosts = currentPosts.filter((post) => {
        const id = adapter.getPostId(post);
        const isDeleted = id !== null && deletedSet.has(id);
        if (isDeleted) post.remove();
        return !isDeleted;
    });

    // 신규 게시물 없으면 종료
    if (diff.newPosts.length === 0 && diff.tailPosts.length === 0) return;


    // 공지, 광고를 제외한 일반 게시물 찾기
    const firstNormalPost = remainingPosts.find((post) => !(adapter.isPinned?.(post) ?? false));
    const lastPinned = firstNormalPost
        ? null
        : [...remainingPosts].reverse().find((post) => adapter.isPinned?.(post) ?? false);
    const anchor = firstNormalPost ?? lastPinned?.nextElementSibling ?? null;

    const fragment = document.createDocumentFragment();
    diff.newPosts.forEach((post) => fragment.appendChild(post));
    parent.insertBefore(fragment, anchor);

    const lastNormalPost = [...remainingPosts]
        .reverse()
        .find((post) => !(adapter.isPinned?.(post) ?? false));
    const tailFragment = document.createDocumentFragment();
    diff.tailPosts.forEach((post) => tailFragment.appendChild(post));
    lastNormalPost?.after(tailFragment);

    animateNewPosts(diff.newPosts);
    arcaNewPostTimes([...diff.newPosts, ...diff.tailPosts]);
}

// 아카라이브는 작성일이 기본 2000.01.01 형식으로 나와서 가공해야 함
function arcaNewPostTimes(posts: HTMLElement[]) {
    const now = new Date();

    posts.forEach((post) => {
        const timeEl = post.querySelector<HTMLTimeElement>('time[data-format]');
        if (!timeEl?.dateTime) return;

        const postDate = new Date(timeEl.dateTime);
        const isToday =
            postDate.getFullYear() === now.getFullYear() &&
            postDate.getMonth() === now.getMonth() &&
            postDate.getDate() === now.getDate();

        if (isToday) {
            timeEl.textContent = postDate.toLocaleTimeString('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
            });
        }
    });
}

// 기존 게시물의 조회수, 추천수, 댓글수 갱신
export function syncPostStats(adapter: SiteAdapter, fetchedPosts: HTMLElement[]) {
    const fetchedById = new Map<string, HTMLElement>();
    fetchedPosts.forEach((post) => {
        const id = adapter.getPostId(post);
        if (id !== null && !adapter.isPinned(post)) fetchedById.set(id, post);
    });

    document.querySelectorAll<HTMLElement>(adapter.postSelector).forEach((post) => {
        if (adapter.isPinned(post)) return;

        const id = adapter.getPostId(post);
        const fetched = id !== null ? fetchedById.get(id) : undefined;
        // 목록에 없거나, 방금 새 글로 들어온 노드(받아온 노드 그대로)면 스킵
        if (!fetched || fetched === post) return;

        const cells = post.querySelectorAll(adapter.statSelector);
        const fetchedCells = fetched.querySelectorAll(adapter.statSelector);

        // 칸 구성이 다르면(댓글 0 -> 1로 댓글 칸이 새로 생김 등) 행 단위로 교체
        if (cells.length !== fetchedCells.length) {
            post.replaceWith(fetched);
            arcaNewPostTimes([fetched]);
            return;
        }

        // 구성이 같으면 텍스트만 변경
        cells.forEach((cell, index) => {
            const text = fetchedCells[index]?.textContent ?? '';
            if (cell.textContent !== text) cell.textContent = text;
        });
    });
}