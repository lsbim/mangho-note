import type { IdentityType, MemoStorage, Site, } from "@/types/memoType";
import { memoStorage } from "@/storage/memoStorage";

export const STATUS_OPTIONS = {
    good: {
        label: "좋음",
        color: "#6B9E5A",
        postBg: "#6B9E5A33",
    },
    normal: {
        label: "보통",
        color: "#B89B45",
        postBg: "#B89B4533",
    },
    bad: {
        label: "표독",
        color: "#A45B5B",
        postBg: "#A45B5B33",
    },
} as const;

function findMemo(
    data: MemoStorage,
    site: Site,
    boardId: string,
    identityType: IdentityType,
    identity: string,
) {
    // 현재 게시판의 메모가 최우선 적용
    return (
        data[site]?.[boardId]?.[identityType]?.[identity] ??
        data[site]?.all_board?.[identityType]?.[identity]
    );
}

function applyMemoToPost(
    post: HTMLElement,
    data: MemoStorage,
    site: Site,
    boardId: string,
) {
    const writer = post.querySelector<HTMLElement>(".ub-writer");

    if (!writer) return;

    let identityType: IdentityType | undefined;
    let identity: string | undefined;

    if (writer.dataset.uid) {
        identityType = "id";
        identity = writer.dataset.uid;
    } else if (writer.dataset.ip) {
        identityType = "ip";
        identity = writer.dataset.ip;
    }

    if (!identityType || !identity) return;

    const memo = findMemo(
        data,
        site,
        boardId,
        identityType,
        identity,
    );

    if (!memo) return;

    post.style.backgroundColor = STATUS_OPTIONS[memo.status].postBg;
    post.dataset.manghoMemo = "true";
}

export async function initMemoHighlight() {
    const site = getSite();
    const boardId = getBoardId();

    if (!boardId || !site) return;

    let data = await memoStorage.getValue();

    const applyAll = () => {
        const posts = document.querySelectorAll<HTMLElement>(".ub-content");

        posts.forEach((post) => {
            applyMemoToPost(post, data, site, boardId);
        });
    };

    applyAll();

    const stopWatch = memoStorage.watch((newData) => {
        data = newData;
        applyAll();
    });

    // 동적으로 추가되는 게시물 검사(예시: dcrefresher)
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (!(node instanceof HTMLElement)) return;

                if (node.matches(".ub-content")) {
                    applyMemoToPost(node, data, site, boardId);
                }

                node.querySelectorAll<HTMLElement>(".ub-content")
                    .forEach((post) => {
                        applyMemoToPost(post, data, site, boardId);
                    });
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });

    return () => {
        stopWatch();
        observer.disconnect();
    };
}