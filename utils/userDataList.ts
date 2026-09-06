import { requestOpenMemoModal } from '@/components/MemoModal';

// 유저 아이디 클릭 시 나오는 메뉴 목록
export function initUserDataList() {

    const observer = new MutationObserver(() => {
        const menu = document.querySelector<HTMLElement>(
            '.user_data.add .user_data_list'
        );

        if (!menu) return;
        if (menu.querySelector('.mangho-note')) return;

        const li = document.createElement('li');
        li.classList.add('bg_grey', 'mangho-note');

        const a = document.createElement('a');
        a.textContent = '망호 메모';

        const icon = document.createElement('em');
        icon.className = 'sp_img icon_go';

        li.append(a);
        a.append(icon);

        li.addEventListener('click', () => {
            requestOpenMemoModal();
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