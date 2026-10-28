import MemoList from "./components/MemoList";
import SettingsTab from "./components/SettingTab";
import iconUrl from '@/assets/icon.png';

const tabs = [
  { id: 0, label: "메모" },
  { id: 1, label: "설정" },
] as const;

function App() {

  const [tab, setTab] = useState(0);

  return (
    <div className="flex flex-col gap-y-2 items-center justify-center w-180 h-100 p-6 bg-[rgba(177,195,253,0.1)] border border-[rgba(177,195,253,0.9)]">
      <div className="flex-1 flex justify-between w-full pl-2 pr-4 items-center">
        <div className="flex items-center gap-x-2">
          <img
            className="w-8 h-8"
            src={iconUrl}
          />
          <span className="font-bold text-[18px]">
            망호 노트
          </span>
        </div>
        <div className="text-zinc-500 font-bold text-[16px] gap-x-4 flex">
          {tabs.map(tabItem => (
            <button
              className={`cursor-pointer ${tab === tabItem.id ? "text-zinc-950" : 'hover:text-zinc-400'}`}
              key={tabItem.id}
              onClick={() => setTab(tabItem.id)}
            >
              {tabItem.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[85%] w-full bg-white rounded-xl border border-[rgba(177,195,253,0.9)] overflow-hidden">
        <div className={`p-4 ${tab === 0 ? 'h-full' : 'hidden'}`}>
          <MemoList />
        </div>
        <div className={tab === 1 ? 'h-full' : 'hidden'}>
          <SettingsTab />
        </div>
      </div>
    </div>
  );
}

export default App;
