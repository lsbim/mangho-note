import ReactDOM from "react-dom/client";
import { defineContentScript } from "wxt/utils/define-content-script";
import '@/assets/index.css';
import { initMemoHighlight } from "@/highlight/memoHighlight";
import { initLongPressGameId } from "@/utils/longPressPost";
import Toast from "@/components/Toast";
import { initUserMenu } from "@/utils/userMenu";

export default defineContentScript({
  matches: [
    "https://gall.dcinside.com/*",
    "https://arca.live/b/*"
  ],
  cssInjectionMode: 'ui',
  async main(ctx) {
    console.log('[망호메모] content script 진입', location.href);
    initUserDataList();
    initMemoHighlight();
    initLongPressGameId();
    initUserMenu();

    const ui = await createShadowRootUi(ctx, {
      name: 'mangho-note',
      position: 'inline',

      onMount: (container) => {
        const root = ReactDOM.createRoot(container);
        root.render(
          <>
            <MemoModal />
            <Toast />
            <MemoTooltip />
            <UserActionMenu />
          </>
        )
        return root;
      },

      onRemove: (root) => root?.unmount(),
    });

    ui.mount();
  },
});
