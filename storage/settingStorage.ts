import { storage } from '#imports';
import type { Site } from '@/types/memoType';

export interface Settings {
    highlightEnabled: boolean;
    tooltipEnabled: boolean;
    refreshInterval: number; // 단위: ms
    siteRefreshEnabled: Record<Site, boolean>;
    onlyManghoCategory: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
    highlightEnabled: true,
    tooltipEnabled: true,
    refreshInterval: 3000,
    siteRefreshEnabled: { dcinside: false, arca: false },
    onlyManghoCategory: false,
};

export const settingsStorage = storage.defineItem<Settings>(
    'local:settings',
    {
        fallback: DEFAULT_SETTINGS,
    }
);

