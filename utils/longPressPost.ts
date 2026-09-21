import { showToast } from '@/components/Toast';
import { findMemoByIdentity, memoStorage } from '@/storage/memoStorage';
import { onNewPost } from '@/utils/postWatcher';
import { getBoardId, getSite } from '@/utils/site';

const LONG_PRESS_MS = 1000;

async function copyGameId(post: HTMLElement) {
    const site = getSite();
    const boardId = getBoardId();

    if (!site) return;

    const identity = getPostIdentity(post, site);

    if (!identity || !boardId) return;

    // 누르는 순간 storage 조회
    const data = await memoStorage.getValue();
    const memo = findMemoByIdentity(
        data,
        site,
        boardId,
        identity.identityType,
        identity.identity
    );

    if (!memo?.gameId) return;

    try {
        await navigator.clipboard.writeText(memo.gameId);
        showToast(`${memo?.gameId} 복사되었습니다.`, 'success');
    } catch (error) {
        showToast('복사에 실패했습니다.', 'error');
    }
}

function attachLongPress(post: HTMLElement, isTarget: boolean) {
    post.dataset.manghoLongPressEnabled = String(isTarget);

    if (post.dataset.manghoLongPress === 'true') return;
    post.dataset.manghoLongPress = 'true';

    let longPressFired = false;

    // 타이머 ID
    let timer: number | null = null;
    const clearTimer = () => {
        if (timer !== null) { // 타이머가 작동 중일 때 clear
            window.clearTimeout(timer);
            timer = null;
        }
    };

    post.addEventListener('pointerdown', () => {
        if (post.dataset.manghoLongPressEnabled !== 'true') {
            return;
        }

        longPressFired = false;

        clearTimer();
        timer = window.setTimeout(() => {
            timer = null;
            
            if (post.dataset.manghoLongPressEnabled !== 'true') {
                return;
            }

            longPressFired = true;
            copyGameId(post); // 
        }, LONG_PRESS_MS);
    });

    post.addEventListener('pointerup', clearTimer);
    post.addEventListener('pointercancel', clearTimer);
    post.addEventListener('pointerleave', clearTimer);
    post.addEventListener('click', (e) => {
        if (longPressFired) {
            e.preventDefault();
            e.stopPropagation();
        }
    });
}

export function initLongPressGameId() {
    return onNewPost(attachLongPress);
}