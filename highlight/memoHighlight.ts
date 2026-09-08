import type { IdentityType, MemoStorage, Site, } from "@/types/memoType";
import { memoStorage } from "@/storage/memoStorage";

const OPACITY_STRING = '33'

export const STATUS_OPTIONS = {
    blue: {
        color: "#4055e3",
        postBg: "#4055e3" + OPACITY_STRING,
    },
    teal: {
        color: "#009E73",
        postBg: "#009E73" + OPACITY_STRING,
    },
    yellow: {
        color: "#f0df2b",
        postBg: "#f0df2b" + OPACITY_STRING,
    },
    orange: {
        color: "#f07e13",
        postBg: "#f07e13" + OPACITY_STRING,
    },
    red: {
        color: "#de1d1d",
        postBg: "#de1d1d" + OPACITY_STRING,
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