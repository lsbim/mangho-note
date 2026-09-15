import { findMemoByIdentity, memoStorage } from "@/storage/memoStorage";
import type { IdentityType, MemoStatus, MemoStorage, Site, } from "@/types/memoType";
import { getSettings, initSettingsCache } from "../cache/settingCache";

const OPACITY_STRING = '29'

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

export const STATUS_ORDER = Object.keys(STATUS_OPTIONS) as MemoStatus[];

function applyMemoToPost(
    post: HTMLElement,
    data: MemoStorage,
    site: Site,
    boardId: string,
) {
    if (!getSettings().highlightEnabled) {
        if (post.dataset.manghoMemo) {
            post.style.backgroundColor = "";
            delete post.dataset.manghoMemo;
            delete post.dataset.manghoMemoText;
        }
        return;
    }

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

    const memo = findMemoByIdentity(
        data,
        site,
        boardId,
        identityType,
        identity,
    );

    if (!memo) {
        if (post.dataset.manghoMemo) {
            post.style.backgroundColor = "";
            delete post.dataset.manghoMemo;
            delete post.dataset.manghoMemoText;
        }
        return;
    }

    post.style.backgroundColor = STATUS_OPTIONS[memo.status].postBg;
    post.dataset.manghoMemo = "true";
    post.dataset.manghoMemoText = memo.gameId
        ? `${memo.gameId}\n${memo.memo}`
        : memo.memo;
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

    const stopMemoWatch = memoStorage.watch((newData) => {
        data = newData;
        applyAll();
    });

    const stopSettingsWatch = await initSettingsCache(applyAll);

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
        stopMemoWatch();
        stopSettingsWatch();
        observer.disconnect();
    };
}