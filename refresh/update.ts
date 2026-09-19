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

    const firstNormalPost = Array.from(
        document.querySelectorAll<HTMLElement>(adapter.postSelector),
    ).find((post) => !(adapter.isPinned?.(post) ?? false));

    if (firstNormalPost) {
        diff.newPosts.forEach((post) => parent.insertBefore(post, firstNormalPost));
    } else {
        [...diff.newPosts].reverse().forEach((post) => parent.prepend(post));
    }

    animateNewPosts(diff.newPosts);
}