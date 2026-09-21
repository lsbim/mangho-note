import { settingsStorage, type Settings } from "@/storage/settingStorage";

let cachedSettings: Settings = {
    highlightEnabled: true,
    tooltipEnabled: true,
    refreshInterval: 3000,
    siteRefreshEnabled: { dcinside: false, arca: false },
    onlyManghoCategory: true,
};

let loadPromise: Promise<void> | null = null;

export function getSettings(): Settings {
    return cachedSettings;
}

export function loadSettingsCache(): Promise<void> {
    if (!loadPromise) {
        loadPromise = settingsStorage.getValue().then((value) => {
            cachedSettings = value;
        });
    }
    return loadPromise;
}

export function watchSettings(onChange?: (settings: Settings) => void): () => void {
    return settingsStorage.watch((next) => {
        cachedSettings = next;
        onChange?.(next);
    });
}