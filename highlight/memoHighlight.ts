import { findMemoByIdentity, memoStorage } from "@/storage/memoStorage";
import type { MemoStatus, MemoStorage, Site } from "@/types/memoType";
import { getSettings, initSettingsCache } from "../cache/settingCache";

const OPACITY_STRING = '29'

export const MEMO_STATUS_OPTIONS = {
    blue: {
        color: "#0072B2",
        postBg: "#0072B2" + OPACITY_STRING,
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
    purple: {
        color: "#CC79A7",
        postBg: "#CC79A7" + OPACITY_STRING,
    },
} as const;

export const STATUS_ORDER = Object.keys(MEMO_STATUS_OPTIONS) as MemoStatus[];

function applyMemoToPost(
    post: HTMLElement,
    data: MemoStorage,
    site: Site,
    boardId: string,
) {
    if (!getSettings().highlightEnabled) {
        clearHighlight(post);
        return;
    }

    const identityData = getPostIdentity(post, site);
    if (!identityData) return;

    const memo = findMemoByIdentity(
        data,
        site,
        boardId,
        identityData.identityType,
        identityData.identity
    );

    if (!memo) {
        clearHighlight(post);
        return;
    }

    post.style.backgroundColor = MEMO_STATUS_OPTIONS[memo.status].postBg;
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

    const applyOne = (post: HTMLElement) => applyMemoToPost(post, data, site, boardId);

    const stopWatchingPosts = onNewPost(applyOne);

    const stopMemoWatch = memoStorage.watch((newData) => {
        data = newData;
        reapplyToAll();
    });

    const stopSettingsWatch = await initSettingsCache(() => reapplyToAll());

    return () => {
        stopWatchingPosts();
        stopMemoWatch();
        stopSettingsWatch();
    };
}

function clearHighlight(post: HTMLElement) {
    if (!post.dataset.manghoMemo) return;
    post.style.backgroundColor = "";
    delete post.dataset.manghoMemo;
    delete post.dataset.manghoMemoText;
}