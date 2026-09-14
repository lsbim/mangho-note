import { settingsStorage, type Settings } from "@/storage/settingStorage";

let cachedSettings: Settings = {
    highlightEnabled: true,
    tooltipEnabled: true,
};

export function getSettings(): Settings {
    return cachedSettings;
}

export async function initSettingsCache(onChange?: (settings: Settings) => void) {
    cachedSettings = await settingsStorage.getValue(); // 최초 1회만 storage 접근

    const unwatch = settingsStorage.watch((next) => {
        cachedSettings = next;
        onChange?.(next);
    });

    return unwatch;
}