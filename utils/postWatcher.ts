
type PostHandler = (post: HTMLElement) => void;

const handlers = new Set<PostHandler>();

let observer: MutationObserver | null = null;

function runHandlers(post: HTMLElement) {
    handlers.forEach((handler) => handler(post));
}

function applyToAll() {
    document.querySelectorAll<HTMLElement>('.ub-content').forEach(runHandlers);
}

function ensureObserverStarted() {
    // MutationObserver는 longPress, highlight 등 여러 호출에도 단 한 번만 만들어짐
    if (observer) return;

    observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (!(node instanceof HTMLElement)) return;
                if (node.matches('.ub-content')) runHandlers(node);
                node.querySelectorAll<HTMLElement>('.ub-content').forEach(runHandlers);
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

// 새 게시물이 나타날 때마다(기존 게시물 포함, 즉시 1회) handler 실행
export function onNewPost(handler: PostHandler): () => void {
    handlers.add(handler);

    ensureObserverStarted();
    document.querySelectorAll<HTMLElement>('.ub-content').forEach(handler);

    return () => handlers.delete(handler);
}

// storage 변경 등 이미 있는 게시물 전체에 재적용이 필요할 때
export function reapplyToAll() {
    applyToAll();
}