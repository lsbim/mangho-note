import type { SiteAdapter } from '@/utils/site';
import type { PostDiff } from './refreshLogic';
import { animateNewPosts } from './refreshLogic';


export function updatePostList(adapter: SiteAdapter, diff: PostDiff, fetchedPosts: HTMLElement[]) {
    const currentPosts = Array.from(
        document.querySelectorAll<HTMLElement>(adapter.postSelector),
    );

    const parent = currentPosts[0]?.parentElement;
    if (!parent) return;

    // 공지, 광고, 열제목은 건드리지 않고 일반 게시물만 응답과 똑같이 맞춤
    const domPosts = currentPosts.filter((post) => !adapter.isPinned(post));
    const domById = new Map(domPosts.map((post) => [adapter.getPostId(post), post]));

    // 응답 순서대로 나열하되, 이미 있는 행은 그대로 재사용
    const rowById = new Map<string, HTMLElement>();
    fetchedPosts.forEach((post) => {
        const id = adapter.getPostId(post);
        if (id === null || adapter.isPinned(post) || rowById.has(id)) return;
        rowById.set(id, domById.get(id) ?? post);
    });
    const rows = [...rowById.values()];

    // 목록 바로 뒤의 요소 (보통 null)
    let anchor: Element | null = domPosts[domPosts.length - 1]?.nextElementSibling ?? null;

    // 응답에 없는 행 제거
    const keep = new Set(rows);
    domPosts.filter((post) => !keep.has(post)).forEach((post) => post.remove());

    // 뒤에서부터 배치, 이미 제자리인 행은 옮기지 않음
    for (let i = rows.length - 1; i >= 0; i--) {
        const row = rows[i]!;
        if (row.parentElement !== parent || row.nextElementSibling !== anchor) {
            parent.insertBefore(row, anchor);
        }
        anchor = row;
    }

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