import { requestOpenMemoModal } from '@/components/MemoModal';

// 유저 아이디 클릭 시 나오는 메뉴 목록
export function initUserDataList() {

    const observer = new MutationObserver(() => {
        const menu = document.querySelector<HTMLElement>(
            '.user_data.add .user_data_list'
        );

        if (!menu) return;
        if (menu.querySelector('.mangho-note')) return;

        // 망호 메모 버튼 추가
        const li = document.createElement('li');
        li.classList.add('bg_grey', 'mangho-note');

        const a = document.createElement('a');
        a.textContent = '망호 메모';

        const icon = document.createElement('em');
        icon.className = 'sp_img icon_go';

        li.append(a);
        a.append(icon);

        // 유저 정보 준비
        const userATag = menu.querySelector<HTMLAnchorElement>('.nick a')
        const hasId = userATag ? true : false;
        const userIdentity = userATag && hasId
            ? userATag?.href.split('/').pop()
            : menu.querySelector('.nick .font_grey')?.textContent

        const isLogin = userIdentity?.startsWith('(') ? 'ip' : 'id';

        const resultIdentity = isLogin === 'ip' &&
            userIdentity?.startsWith('(') &&
            userIdentity?.endsWith(')')
            ? userIdentity.slice(1, -1)
            : userIdentity;

        li.addEventListener('click', () => {
            requestOpenMemoModal({
                identity: resultIdentity ?? '',
                identityType: isLogin
            });
        });

        menu.appendChild(li);
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true,
    });

    return () => {
        observer.disconnect();
    };
}