import { findMemo, memoStorage } from '@/storage/memoStorage';
import { getPostIdentity } from '@/utils/postIdentity';
import { getSite } from '@/utils/site';
import { getBoardId } from '@/utils/site';
import { onNewPost } from '@/utils/postWatcher';

const LONG_PRESS_MS = 1000;

async function copyGameId(post: HTMLElement) {
    const site = getSite();
    const boardId = getBoardId();

    if (!site) return;

    const identity = getPostIdentity(post, site);

    if (!identity || !boardId) return;

    // 누르는 순간 storage 조회
    const data = await memoStorage.getValue();
    const memo = findMemo(
        data,
        site,
        boardId,
        identity.identityType,
        identity.identity
    );

    if (!memo?.gameId) return;

    try {
        await navigator.clipboard.writeText(memo.gameId);
        console.log(`복사된 gameId: ${memo.gameId}`)
    } catch (error) {
        console.error(`복사 실패!! gameId: ${memo.gameId}`)
    }
}

function attachLongPress(post: HTMLElement) {
    if (post.dataset.manghoLongPress === 'true') return;
    post.dataset.manghoLongPress = 'true';

    // 타이머 ID
    let timer: number | null = null;
    const clearTimer = () => {
        if (timer !== null) { // 타이머가 작동 중일 때 clear
            window.clearTimeout(timer);
            timer = null;
        }
    };

    post.addEventListener('pointerdown', () => {
        clearTimer();
        timer = window.setTimeout(() => {
            timer = null;
            copyGameId(post); // 
        }, LONG_PRESS_MS);
    });

    post.addEventListener('pointerup', clearTimer);
    post.addEventListener('pointercancel', clearTimer);
    post.addEventListener('pointerleave', clearTimer);
}

export function initLongPressGameId() {
    return onNewPost(attachLongPress);
}