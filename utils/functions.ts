import type { identityData } from "@/types/memoType";

export function parseArcaIdentity(el: HTMLElement): identityData | undefined {
    const memberInfo = el?.dataset?.filter

    if (!memberInfo) return undefined;

    // data-filter='가나다#123'
    if (memberInfo.includes('#')) {
        const [, memberCode] = memberInfo.split('#');

        return {
            identity: memberCode ?? memberInfo,
            identityType: 'id'
        }
    } else {

        // data-filter='ㅇㅇ, 218.51'
        if (memberInfo.includes(',')) {

            const [, memberIp] = memberInfo.split(',')
            return {
                identity: memberIp ? memberIp.trim() : memberInfo,
                identityType: 'ip'
            }
        } else {

            return {
                identity: memberInfo,
                identityType: 'nickname'
            }
        }
    }
}