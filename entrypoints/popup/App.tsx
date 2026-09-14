import MemoList from "./components/MemoList";
import SettingsTab from "./components/SettingTab";

const tabs = [
  { id: 0, label: "메모" },
  { id: 1, label: "설정" },
] as const;

function App() {

  const [tab, setTab] = useState(0);

  return (
    <div className="flex flex-col gap-y-2 items-center justify-center w-170 h-100 p-6">
      <div className="flex-1 flex justify-between w-full px-6 items-center">
        <span className="font-bold text-[18px]">
          망호 메모
        </span>
        <div className="text-zinc-400 font-bold text-[16px] gap-x-4 flex">
          {tabs.map(tabItem => (
            <button
              className={`cursor-pointer ${tab === tabItem.id ? "text-zinc-900" : 'hover:text-zinc-300'}`}
              key={tabItem.id}
              onClick={() => setTab(tabItem.id)}
            >
              {tabItem.label}
            </button>
          ))}
        </div>
      </div>
      <div className="h-[85%] w-full">
        <div className={tab === 0 ? 'h-full' : 'hidden'}>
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
