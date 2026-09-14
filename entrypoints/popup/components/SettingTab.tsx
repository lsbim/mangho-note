
import { settingsStorage, type Settings } from '@/storage/settingStorage';
import { useEffect, useState } from 'react';

const SETTING_ITEMS: { key: keyof Settings; label: string; description: string }[] = [
    { key: 'highlightEnabled', label: '게시물 배경색 표시', description: '메모가 있는 게시물에 배경색을 표시합니다.' },
    { key: 'tooltipEnabled', label: '메모 툴팁 표시', description: '게시물에 마우스를 올리면 메모 내용을 보여줍니다.' },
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

    return (
        <div className="flex flex-col gap-y-4 p-4 w-full">
            {SETTING_ITEMS.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-x-4">
                    <div>
                        <div className="font-medium text-[16px]">{item.label}</div>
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
        </div>
    );
};

export default SettingsTab;