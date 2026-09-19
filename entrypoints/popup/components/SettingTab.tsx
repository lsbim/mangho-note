
import { settingsStorage, type Settings } from '@/storage/settingStorage';
import { useEffect, useState } from 'react';
import Slider from '../common/Slider';

const TOGGLE_ITEMS: { key: 'highlightEnabled' | 'tooltipEnabled'; label: string; description: string }[] = [
    { key: 'highlightEnabled', label: '게시물 배경색 표시', description: '메모가 있는 게시물에 배경색을 표시합니다.' },
    { key: 'tooltipEnabled', label: '메모 툴팁 표시', description: '게시물에 마우스를 올리면 메모 내용을 보여줍니다.' },
];

const SITE_REFRESH_ITEMS: { key: 'dcinside' | 'arca'; label: string }[] = [
    { key: 'dcinside', label: '디시인사이드' },
    { key: 'arca', label: '아카라이브' },
];

const SettingsTab = () => {
    const [settings, setSettings] = useState<Settings | null>(null);

    useEffect(() => {
        settingsStorage.getValue().then(setSettings);
    }, []);

    if (!settings) return null;

    const handleToggle = async (key: keyof Settings) => {
        const next = { ...settings, [key]: !settings[key] };
        setSettings(next);
        await settingsStorage.setValue(next);
    };

    const handleSiteRefreshToggle = async (site: 'dcinside' | 'arca') => {
        const next = {
            ...settings,
            siteRefreshEnabled: {
                ...settings.siteRefreshEnabled,
                [site]: !settings.siteRefreshEnabled[site],
            },
        };
        setSettings(next);
        await settingsStorage.setValue(next);
    };

    const handleIntervalChange = async (value: number) => {
        const next = { ...settings, refreshInterval: value };
        setSettings(next);
        await settingsStorage.setValue(next);
    };

    const anyRefreshEnabled = settings.siteRefreshEnabled.dcinside || settings.siteRefreshEnabled.arca;

    return (
        <div className="flex flex-col gap-y-5 p-4 w-full h-full overflow-y-auto">
            {TOGGLE_ITEMS.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-x-4">
                    <div>
                        <div className="text-[16px]">{item.label}</div>
                        <div className="text-[12px] text-gray-500">{item.description}</div>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={settings[item.key]}
                        onClick={() => handleToggle(item.key)}
                        className="relative h-6 w-11 shrink-0 cursor-pointer overflow-hidden rounded-full bg-gray-300"
                    >
                        {/* on 상태 배경 */}
                        <span className="absolute inset-0 bg-[#6c79c2]" />

                        {/* off 상태 배경 */}
                        <span
                            className="absolute inset-0 origin-right bg-gray-300 transition-transform duration-200 ease-out"
                            style={{ transform: settings[item.key] ? 'scaleX(0)' : 'scaleX(1)' }}
                        />

                        {/* 손잡이 */}
                        <span
                            className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                            style={{ transform: settings[item.key] ? 'translateX(20px)' : 'translateX(0)' }}
                        />
                    </button>
                </div>
            ))}

            <div className="flex flex-col gap-y-3">
                <div>
                    <div className="text-[16px]">자동 새로고침</div>
                    <div className="text-[12px] text-gray-500">자동으로 새로고침 합니다.</div>
                </div>

                <div className={`flex items-center justify-between gap-x-4 pl-1 ${!anyRefreshEnabled ? 'opacity-50' : ''}`}>
                    <span className="text-[13px] text-gray-600">새로고침 주기</span>
                    <div className="w-[40%]">
                        <Slider
                            value={settings.refreshInterval}
                            min={1500}
                            max={15000}
                            step={1}
                            typeText="ms"
                            onChange={(ms) => handleIntervalChange(ms)}
                            disabled={!anyRefreshEnabled}
                        />
                    </div>
                </div>

                {SITE_REFRESH_ITEMS.map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-x-4 pl-1">
                        <span className="text-[13px] text-gray-600">{item.label}</span>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={settings.siteRefreshEnabled[item.key]}
                            onClick={() => handleSiteRefreshToggle(item.key)}
                            className="relative h-6 w-11 shrink-0 cursor-pointer overflow-hidden rounded-full bg-gray-300"
                        >
                            <span className="absolute inset-0 bg-[#6c79c2]" />
                            <span
                                className="absolute inset-0 origin-right bg-gray-300 transition-transform duration-200 ease-out"
                                style={{ transform: settings.siteRefreshEnabled[item.key] ? 'scaleX(0)' : 'scaleX(1)' }}
                            />
                            <span
                                className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                                style={{ transform: settings.siteRefreshEnabled[item.key] ? 'translateX(20px)' : 'translateX(0)' }}
                            />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SettingsTab;