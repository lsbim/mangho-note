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
    if (diff.newPosts.length === 0) return;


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