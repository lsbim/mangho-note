import type { IdentityType, Site } from "@/types/memoType";

export function getPostIdentity(
    post: HTMLElement,
    site: Site,
): { identityType: IdentityType; identity: string } | null {

    if (site === 'dcinside') {
        const writer = post.querySelector<HTMLElement>('.ub-writer');
        if (!writer) return null;

        // data-uid="..."
        if (writer.dataset.uid) {
            return {
                identityType: 'id',
                identity: writer.dataset.uid
            }
        };
        // data-ip="..."
        if (writer.dataset.ip) {
            return {
                identityType: 'ip',
                identity: writer.dataset.ip
            }
        };
        return null;

    } else if (site === 'arca') {
        const writer = post.querySelector<HTMLElement>('[data-filter]');
        if (!writer) return null;

        const memberInfo = writer?.dataset?.filter
        if (!memberInfo) return null;

        // data-filter='ㅇㅇ, 218.51'
        if (memberInfo.includes(',')) {

            const [, memberIp] = memberInfo.split(',')
            return {
                identity: memberIp ? memberIp.trim() : memberInfo,
                identityType: 'ip'
            }
        } else {

            const filteredNickname = memberInfo.includes('#')
                ? (memberInfo.split('#')[0] ?? '')
                : memberInfo

            return {
                identity: filteredNickname,
                identityType: 'nickname'
            }
        }
    }

    return null;
}