import { requestOpenMemoModal } from '@/components/MemoModal';
import { requestOpenUserActionMenu } from '@/components/UserActionMenu';

// 다른 사이트 추가 시 객체로 만들고 param과 일치하는 셀렉터로
const NICKNAME_SELECTOR = '.user-info';

export function initUserMenu() {

    function handleClick(e: MouseEvent) {
        // 휠클릭/Ctrl,Cmd + 클릭은 '새 탭에서 열기' 등 브라우저 기본 동작이니 건들X
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;

        const target = (e.target as HTMLElement)?.closest<HTMLElement>(NICKNAME_SELECTOR);
        if (!target) return;

        // 아카라이브: 게시물 목록 - nickname, 게시물 내부 - nickname#uid
        const filterEl = target.querySelector<HTMLElement>('[data-filter]');
        if (!filterEl) return;

        const identityData = getPostIdentity(target, 'arca');
        if (!identityData) return;

        const anchor = filterEl instanceof HTMLAnchorElement ? filterEl : null;

        e.preventDefault();

        const rect = filterEl.getBoundingClientRect();

        requestOpenUserActionMenu({
            top: rect.bottom + window.scrollY + 4,
            left: rect.left + window.scrollX,
            items: [
                ...(anchor?.href
                    ? [{ label: '프로필 이동', onClick: () => { window.location.href = anchor.href; } }]
                    : []),
                { label: '망호 노트', onClick: () => requestOpenMemoModal(identityData) },
            ],
        });

    }

    document.body.addEventListener('click', handleClick);

    return () => {
        document.body.removeEventListener('click', handleClick);
    };
}