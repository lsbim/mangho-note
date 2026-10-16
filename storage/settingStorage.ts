import { storage } from '#imports';
import type { Site } from '@/types/memoType';

export const MIN_REFRESH_INTERVAL = 2_000; // 새로고침 주기 최소값

export interface Settings {
    highlightEnabled: boolean;
    tooltipEnabled: boolean;
    refreshInterval: number; // 단위: ms
    siteRefreshEnabled: Record<Site, boolean>;
    onlyManghoCategory: boolean;
    highlightOpacity: number; // 단위: %
    autoCopyCodeEnabled: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
    highlightEnabled: true,
    tooltipEnabled: true,
    refreshInterval: 3000,
    siteRefreshEnabled: { dcinside: false, arca: false },
    onlyManghoCategory: false,
    highlightOpacity: 16,
    autoCopyCodeEnabled: false,
};

export const settingsStorage = storage.defineItem<Settings>(
    'local:settings',
    {
        fallback: DEFAULT_SETTINGS,
    }
);

