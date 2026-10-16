import ReactDOM from "react-dom/client";
import { defineContentScript } from "wxt/utils/define-content-script";
import '@/assets/index.css';
import { initMemoHighlight } from "@/highlight/memoHighlight";
import { initLongPressGameId } from "@/utils/longPressPost";
import Toast from "@/components/Toast";
import { initUserMenu } from "@/utils/userMenu";
import { initRefresh } from "@/refresh/poller";
import { loadSettingsCache } from "@/cache/settingCache";
import { initAutoCopyCode } from "@/utils/autoCopyCode";

export default defineContentScript({
  matches: [
    "https://gall.dcinside.com/*",
    "https://arca.live/b/*"
  ],
  cssInjectionMode: 'ui',
  async main(ctx) {
    await loadSettingsCache();

    initUserDataList();
    initMemoHighlight();
    initLongPressGameId();
    initUserMenu();

    const stopRefresh = initRefresh(ctx);
    if (stopRefresh) ctx.onInvalidated(stopRefresh);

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

    const stopAutoCopy = await initAutoCopyCode();
    if (stopAutoCopy) ctx.onInvalidated(stopAutoCopy);
  },
});
