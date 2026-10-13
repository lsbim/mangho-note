
import { MIN_REFRESH_INTERVAL, settingsStorage, type Settings } from '@/storage/settingStorage';
import { useEffect, useState } from 'react';
import Slider from '../common/Slider';
import ToggleSwitch from '../common/ToggleSwitch';

const TOGGLE_ITEMS: {
    key: 'tooltipEnabled' | 'onlyManghoCategory';
    label: string;
    description: string;
}[] = [
        { key: 'onlyManghoCategory', label: '망호 말머리만 배경색 표시', description: '"망호"가 포함된 말머리만 배경색을 표시합니다.' },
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

    const handleOpacityChange = async (value: number) => {
        const next = { ...settings, highlightOpacity: value };
        setSettings(next);
        await settingsStorage.setValue(next);
    };

    const anyRefreshEnabled = settings.siteRefreshEnabled.dcinside || settings.siteRefreshEnabled.arca;

    /* 
    메인 셋팅: p-4
    셋팅 하위 메뉴: pl-5 p-3
    */
    return (
        <div className="flex flex-col w-full h-full overflow-y-auto">
            <div className="flex flex-col">
                <div
                    onClick={() => handleToggle('highlightEnabled')}
                    className="flex items-center justify-between gap-x-4 hover:bg-zinc-100 p-4 cursor-pointer">
                    <div>
                        <div className="text-[16px]">게시물 배경색 표시</div>
                        <div className="text-[12px] text-zinc-500">메모가 있는 게시물에 배경색을 표시합니다.</div>
                    </div>
                    <ToggleSwitch
                        checked={settings.highlightEnabled}
                    />
                </div>

                <div className={`flex items-center justify-between gap-x-4 pl-5 p-3 ${!settings.highlightEnabled ? 'opacity-50' : ''}`}>
                    <span className="text-[13px] text-zinc-900">배경색 투명도</span>
                    <div className="w-[40%]">
                        <Slider
                            value={settings.highlightOpacity}
                            min={5}
                            max={50}
                            step={1}
                            typeText="%"
                            onChange={handleOpacityChange}
                            disabled={!settings.highlightEnabled}
                        />
                    </div>
                </div>
            </div>
            {TOGGLE_ITEMS.map((item) => (
                <div
                    key={item.key}
                    onClick={() => handleToggle(item.key)}
                    className="flex items-center justify-between gap-x-4 hover:bg-zinc-100 p-4 cursor-pointer">
                    <div>
                        <div className="text-[16px]">{item.label}</div>
                        <div className="text-[12px] text-zinc-500">{item.description}</div>
                    </div>
                    <ToggleSwitch
                        checked={settings[item.key]}
                    />
                </div>
            ))}

            <div className="flex flex-col">
                <div className="p-4">
                    <div className="text-[16px]">자동 새로고침</div>
                    <div className="text-[12px] text-zinc-500">자동으로 새로고침 합니다.</div>
                </div>

                <div className={`flex items-center justify-between gap-x-4 pl-5 p-3 ${!anyRefreshEnabled ? 'opacity-50' : ''}`}>
                    <span className="text-[13px] text-zinc-900">새로고침 주기</span>
                    <div className="w-[40%]">
                        <Slider
                            value={settings.refreshInterval}
                            min={MIN_REFRESH_INTERVAL}
                            max={15000}
                            step={100}
                            typeText="ms"
                            onChange={(ms) => handleIntervalChange(ms)}
                            disabled={!anyRefreshEnabled}
                        />
                    </div>
                </div>

                {SITE_REFRESH_ITEMS.map((item) => (
                    <div
                        key={item.key}
                        onClick={() => handleSiteRefreshToggle(item.key)}
                        className="flex items-center justify-between gap-x-4 hover:bg-zinc-100 pl-5 p-3 cursor-pointer">
                        <span className="text-[13px] text-zinc-900">{item.label}</span>
                        <ToggleSwitch
                            checked={settings.siteRefreshEnabled[item.key]}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default SettingsTab;