import { storage } from '#imports';

export interface Settings {
    highlightEnabled: boolean;
    tooltipEnabled: boolean;
}

const DEFAULT_SETTINGS: Settings = {
    highlightEnabled: true,
    tooltipEnabled: true,
};

export const settingsStorage = storage.defineItem<Settings>(
    'local:settings',
    {
        fallback: DEFAULT_SETTINGS,
    }
);