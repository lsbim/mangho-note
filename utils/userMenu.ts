import { requestOpenMemoModal } from '@/components/MemoModal';
import { requestOpenUserActionMenu } from '@/components/UserActionMenu';
import type { identityData } from '@/types/memoType';
import { parseArcaIdentity } from './functions';

// 다른 사이트 추가 시 객체로 만들고 param과 일치하는 셀렉터로
const NICKNAME_SELECTOR = '.user-info';

export function initUserMenu() {

    function handleClick(e: MouseEvent) {
        // 휠클릭/Ctrl,Cmd + 클릭은 '새 탭에서 열기' 등 브라우저 기본 동작이니 건들X
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;


        const target = (e.target as HTMLElement)?.closest<HTMLElement>(NICKNAME_SELECTOR);
        if (!target) return;

        const anchor = target.querySelector<HTMLAnchorElement>('a');

        if (anchor?.href) {
            e.preventDefault(); // 기본 프로필 이동을 막고 메뉴 오픈

            const identityData: identityData | undefined = parseArcaIdentity(anchor)
            if (!identityData) return;

            const rect = anchor.getBoundingClientRect();

            requestOpenUserActionMenu({
                top: rect.bottom + 4,
                left: rect.left,
                items: [
                    {
                        label: '프로필 이동',
                        onClick: () => {
                            window.location.href = anchor.href;
                        },
                    },
                    {
                        label: '망호 메모',
                        onClick: () => {
                            requestOpenMemoModal(identityData);
                        },
                    },
                ],
            });
        } else {

            const span = target.querySelector<HTMLElement>('span');
            if (!span) return;

            const identityData = parseArcaIdentity(span);
            if (!identityData) return;

            const rect = span.getBoundingClientRect();

            requestOpenUserActionMenu({
                top: rect.bottom + 4,
                left: rect.left,
                items: [
                    {
                        label: '망호 메모',
                        onClick: () => requestOpenMemoModal(identityData),
                    },
                ],
            });
        }

    }

    document.body.addEventListener('click', handleClick);

    return () => {
        document.body.removeEventListener('click', handleClick);
    };
}