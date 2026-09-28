import { getSettings, watchSettings } from "@/cache/settingCache";

interface WatchTarget {
    selector: string;
    isTarget: (el: HTMLElement) => boolean;
    handlers: Set<PostHandler>;
}
type PostHandler = (post: HTMLElement, isTarget: boolean) => void;
type PostApply = (post: HTMLElement) => void;

const watchTargets: WatchTarget[] = [];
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

function runHandlersFor(target: WatchTarget, el: HTMLElement) {
    const isTarget = target.isTarget(el);
    target.handlers.forEach((handler) => handler(el, isTarget));
}

function applyToAll() {
    for (const target of watchTargets) {
        document.querySelectorAll<HTMLElement>(target.selector).forEach((el) => runHandlersFor(target, el));
    }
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
                for (const target of watchTargets) {
                    if (node.matches(target.selector)) runHandlersFor(target, node);
                    node.querySelectorAll<HTMLElement>(target.selector).forEach((el) => runHandlersFor(target, el));
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });

    watchSettings(applyToAll);
}

/* 
selector: 메모 적용할 게시글 혹은 댓글 셀렉터,
isTarget: 메모 활성화 대상인지? 아닌지?,
apply: el에 메모 적용 로직,
clear?: el에 메모 해제 로직.
*/
function watchElements(
    selector: string,
    isTarget: (el: HTMLElement) => boolean,
    apply: PostApply,
    clear?: PostApply,
): () => void {

    let target = watchTargets.find((t) => t.selector === selector);
    if (!target) {
        target = { selector, isTarget, handlers: new Set() };
        watchTargets.push(target);
    }

    const handler: PostHandler = (post, isTarget) => {
        if (isTarget) apply(post);
        else clear?.(post);
    };
    target.handlers.add(handler);

    ensureObserverStarted();

    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        handler(el, target!.isTarget(el));
    });

    return () => target!.handlers.delete(handler);
}

/* 
새 게시물이 나타날 때마다(기존 게시물 포함, 즉시 1회) handler 실행 
apply: 게시물에 설정을 적용하는 로직
clear: 설정을 해제하는 로직 
*/
export function onNewPost(apply: PostApply, clear?: PostApply): () => void {
    const selector = getPostSelector();
    if (!selector) return () => { };

    // 게시글은 망호 말머리 유무 옵션이 있으므로
    return watchElements(selector, isTargetCategory, apply, clear);
}

export function onNewComment(apply: PostApply, clear?: PostApply): () => void {
    const site = getSite();
    const selector = site ? SITE_ADAPTERS[site].commentSelector : null;
    if (!selector) return () => { };

    // 댓글은 말머리 상관없이 모두 표시하기 때문에 true
    return watchElements(selector, () => true, apply, clear);
}

// storage 변경 등 이미 있는 게시물 전체에 재적용이 필요할 때
export function reapplyToAll() {
    applyToAll();
}