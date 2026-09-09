import type { IdentityType, Site } from '@/types/memoType';

export function getPostIdentity(
    post: HTMLElement,
    site: Site,
): { identityType: IdentityType; identity: string } | null {
    if (site === 'dcinside') {
        const writer = post.querySelector<HTMLElement>('.ub-writer');
        if (!writer) return null;

        // data-uid="..."
        if (writer.dataset.uid) {
            return { identityType: 'id', identity: writer.dataset.uid }
        };
        // data-ip="..."
        if (writer.dataset.ip) {
            return { identityType: 'ip', identity: writer.dataset.ip }
        };
        return null;
    }

    // 아카라이브 등 대형 커뮤니티 사이트 추가

    return null;
}