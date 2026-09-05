import { initUserDataList } from "@/features/dc_user_data_list/userDataList";
import { defineContentScript } from "wxt/utils/define-content-script";

export default defineContentScript({
  matches: ["https://gall.dcinside.com/*", "https://arca.live/b/*"],
  main() {
    initUserDataList();
  },
});
