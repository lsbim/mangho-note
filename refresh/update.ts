import type { SiteAdapter } from '@/utils/site';
import type { PostDiff } from './refreshLogic';
import { animateNewPosts } from './refreshLogic';


export function updatePostList(adapter: SiteAdapter, diff: PostDiff) {
    const currentPosts = Array.from(
        document.querySelectorAll<HTMLElement>(adapter.postSelector),
    );

    const parent = currentPosts[0]?.parentElement;
    if (!parent) return;

    // 삭제된 게시물 제거
    const deletedSet = new Set(diff.deletedPostIds);
    currentPosts.forEach((post) => {
        const id = adapter.getPostId(post);
        if (id !== null && deletedSet.has(id)) post.remove();
    });

    // 신규 게시물 없으면 종료
    if (diff.newPosts.length === 0) return;

    const remainingPosts = Array.from(
        document.querySelectorAll<HTMLElement>(adapter.postSelector),
    );

    // 공지, 광고를 제외한 일반 게시물 찾기
    const firstNormalPost = Array.from(
        document.querySelectorAll<HTMLElement>(adapter.postSelector),
    ).find((post) => !(adapter.isPinned?.(post) ?? false));

    if (firstNormalPost) {
        diff.newPosts.forEach((post) => parent.insertBefore(post, firstNormalPost));
    } else {
        // 일반 게시물이 전부 페이지 밖으로 밀려나 삭제된 경우, 남은 pinned 뒤에 이어붙임
        const lastPinned = [...remainingPosts].reverse().find((post) => adapter.isPinned?.(post) ?? false);
        const anchor = lastPinned?.nextElementSibling ?? null;

        if (anchor) {
            diff.newPosts.forEach((post) => parent.insertBefore(post, anchor));
        } else {
            diff.newPosts.forEach((post) => parent.appendChild(post));
        }
    }
    
    animateNewPosts(diff.newPosts);
    arcaNewPostTimes(diff.newPosts)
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