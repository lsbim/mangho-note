import { findMemoByIdentity, memoStorage } from "@/storage/memoStorage";
import type { MemoStatus, MemoStorage, Site } from "@/types/memoType";
import { getSettings } from "../cache/settingCache";
import { onNewComment } from "@/utils/postWatcher";

// 아카라이브는 열람한 게시물 제목이 연한 회색이 되어 투명도 연하게 설정
const DC_OPACITY_STRING = '29'
const ARCA_OPACITY_RATIO = 0.625;

function toHexAlpha(percent: number): string {
    return Math.round((percent / 100) * 255).toString(16).padStart(2, '0');
}

// 기본은 디시인사이드 기준
export const MEMO_STATUS_OPTIONS = {
    blue: {
        color: "#0072B2",
        postBg: "#0072B2" + DC_OPACITY_STRING,
    },
    teal: {
        color: "#009E73",
        postBg: "#009E73" + DC_OPACITY_STRING,
    },
    yellow: {
        color: "#f0df2b",
        postBg: "#f0df2b" + DC_OPACITY_STRING,
    },
    orange: {
        color: "#f07e13",
        postBg: "#f07e13" + DC_OPACITY_STRING,
    },
    purple: {
        color: "#CC79A7",
        postBg: "#CC79A7" + DC_OPACITY_STRING,
    },
} as const;

export const STATUS_ORDER = Object.keys(MEMO_STATUS_OPTIONS) as MemoStatus[];

function applyMemoToPost(
    post: HTMLElement,
    data: MemoStorage,
    site: Site,
    boardId: string,
) {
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

    const { highlightEnabled, highlightOpacity } = getSettings();
    const percent = site === 'dcinside'
        ? highlightOpacity
        : highlightOpacity * ARCA_OPACITY_RATIO;

    post.style.backgroundColor = highlightEnabled
        ? MEMO_STATUS_OPTIONS[memo.status].color + toHexAlpha(percent)
        : "";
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

    const stopWatchingPosts = onNewPost(applyOne, clearHighlight);
    const stopWatchingComments = onNewComment(applyOne, clearHighlight);

    const stopMemoWatch = memoStorage.watch((newData) => {
        data = newData;
        reapplyToAll();
    });

    return () => {
        stopWatchingPosts();
        stopWatchingComments();
        stopMemoWatch();
    };
}

function clearHighlight(post: HTMLElement) {
    if (!post.dataset.manghoMemo) return;
    post.style.backgroundColor = "";
    delete post.dataset.manghoMemo;
    delete post.dataset.manghoMemoText;
}