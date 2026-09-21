import { getSettings } from "@/cache/settingCache";
import type { Site } from "@/types/memoType";

type PostHandler = (post: HTMLElement, isTarget: boolean) => void;

const handlers = new Set<PostHandler>();

let observer: MutationObserver | null = null;

function getPostSelector(): string | null {
    const site = getSite();
    return site ? SITE_ADAPTERS[site].postSelector : null;
}

function isTargetCategory(post: HTMLElement): boolean {
    if (!getSettings().onlyManghoCategory) return true;

    const site = getSite();
    if (!site) return false;

    return SITE_ADAPTERS[site].isManghoPost?.(post) ?? false;
}

function runHandlers(post: HTMLElement) {
    const isTarget = isTargetCategory(post);
    handlers.forEach((handler) => handler(post, isTarget));
}

function applyToAll() {
    const selector = getPostSelector();
    if (!selector) return;

    document.querySelectorAll<HTMLElement>(selector).forEach(runHandlers);
}

function ensureObserverStarted() {
    // MutationObserver는 longPress, highlight 등 여러 호출에도 단 한 번만 만들어짐
    if (observer) return;

    const selector = getPostSelector();
    if (!selector) return;

    observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (!(node instanceof HTMLElement)) return;
                if (node.matches(selector)) runHandlers(node);
                node.querySelectorAll<HTMLElement>(selector).forEach(runHandlers);
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

// 새 게시물이 나타날 때마다(기존 게시물 포함, 즉시 1회) handler 실행
export function onNewPost(handler: PostHandler): () => void {
    handlers.add(handler);

    ensureObserverStarted();

    const selector = getPostSelector();
    if (selector) {
        document.querySelectorAll<HTMLElement>(selector).forEach((post) => {
            handler(post, isTargetCategory(post));
        });
    }
    
    return () => handlers.delete(handler);
}

// storage 변경 등 이미 있는 게시물 전체에 재적용이 필요할 때
export function reapplyToAll() {
    applyToAll();
}