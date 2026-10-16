import { getSettings } from '@/cache/settingCache';
import { showToast } from '@/components/Toast';
import { isTestMode } from '@/storage/testModeStorage';
import { onNewPost } from '@/utils/postWatcher';
import { getSite, SITE_ADAPTERS, type SiteAdapter } from '@/utils/site';

const CODE_REGEX = /(?<!\d)\d{6}(?!\d)/; // 숫자 6자리 ex) 대회 코드
const LAST_COPIED_KEY = 'mangho-last-copied-code';

let newestPostNo = 0; // 지금까지 확인한 가장 큰 게시물 번호 (이보다 작은 글이 다시 나타나도 새 글로 보지 않음)
let batch: { postNo: number; post: HTMLElement }[] = [];
let pendingCode: string | null = null; // 포커스가 없어 복사하지 못한 코드
let adapter: SiteAdapter;

async function copyCode(code: string) {
    // 이미 복사한 코드면 건너뜀
    if (code === sessionStorage.getItem(LAST_COPIED_KEY)) return;

    try {
        await navigator.clipboard.writeText(code);
        sessionStorage.setItem(LAST_COPIED_KEY, code);
        pendingCode = null;
        showToast(`${code} 복사되었습니다.`, 'success');
    } catch {
        // 문서에 포커스가 없으면 복사가 거부되므로, 포커스를 되찾을 때 가장 최근 코드를 한 번 다시 시도
        if (pendingCode === null) {
            window.addEventListener('focus', () => {
                const retry = pendingCode;
                pendingCode = null;
                if (retry) copyCode(retry);
            }, { once: true });
        }
        pendingCode = code;
    }
}

// 제목 텍스트에서 6자리 숫자를 찾음
function findCode(post: HTMLElement): string | null {
    const title = post.querySelector(adapter.titleSelector)?.textContent ?? '';
    return title.match(CODE_REGEX)?.[0] ?? null;
}


// 같은 시점에 들어온 게시물들 중 가장 최신 글의 코드만 복사
function flush() {
    const posts = batch.sort((a, b) => b.postNo - a.postNo);
    batch = [];

    // 지금까지 본 가장 큰 게시물 번호보다 큰 번호만 새 글로 봄
    const fresh = posts.filter((item) => item.postNo > newestPostNo);
    newestPostNo = Math.max(newestPostNo, posts[0]?.postNo ?? 0);

    // 설정에서 꺼져 있으면 복사하지 않음
    if (!getSettings().autoCopyCodeEnabled) return;

    for (const { post } of fresh) {
        const code = findCode(post);
        if (!code) continue;

        // 더 오래된 글의 코드로 덮어쓰지 않도록 조치
        copyCode(code);
        break;
    }
}

function collect(post: HTMLElement) {
    if (adapter.isPinned(post)) return;

    // 아카라이브의 글 번호는 경로(/b/채널/번호) 형태라서 마지막 조각만 숫자로 씀
    const postNo = Number(adapter.getPostId(post)?.split('/').pop());
    if (!postNo) return;

    if (batch.length === 0) queueMicrotask(flush);
    batch.push({ postNo, post });
}

export async function initAutoCopyCode() {
    const site = getSite();
    if (!site) return;
    if (!(await isTestMode())) return;

    adapter = SITE_ADAPTERS[site];
    return onNewPost(collect);
}