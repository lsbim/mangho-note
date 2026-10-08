import { applyMemoBackup, exportMemoBackup, mergeMemoBackup, parseMemoBackup, type ParsedBackup } from '@/backup/backup';
import { MEMO_STATUS_OPTIONS, STATUS_ORDER } from '@/highlight/memoHighlight';
import { ALL_BOARD_ID, deleteMemo, memoStorage } from '@/storage/memoStorage';
import type { IdentityType, MemoStatus, MemoStorage, Site } from '@/types/memoType';

interface MemoListItem {
    site: Site;
    boardId: string;
    identityType: IdentityType;
    identity: string;
    memo: string;
    gameId: string;
    status: MemoStatus;
    time: string;
}

type SortKey = 'status' | 'site' | 'boardId' | 'identity' | 'gameId' | 'time';

const COLUMNS: { key: SortKey; label: string; widthClass: string }[] = [
    { key: 'status', label: '색', widthClass: 'w-[6%]' },
    { key: 'site', label: '사이트', widthClass: 'w-[12%]' },
    { key: 'boardId', label: '게시판', widthClass: 'w-[13%]' },
    { key: 'identity', label: '아이디', widthClass: 'w-[15%]' },
    { key: 'gameId', label: '인게임', widthClass: 'w-[15%]' },
    { key: 'time', label: '등록일', widthClass: 'w-[14%]' },
];

const MemoList = () => {

    const [memoItemList, setMemoItemList] = useState<MemoListItem[]>([]);
    const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({
        key: 'time',
        direction: 'desc',
    });
    const [pending, setPending] = useState<ParsedBackup | null>(null);

    useEffect(() => {

        const flatMemoList = (v: MemoStorage): MemoListItem[] => {

            const result: MemoListItem[] = [];

            for (const [site, boards] of Object.entries(v)) { // [dcinside, {...}]
                for (const [boardId, identityTypes] of Object.entries(boards ?? {})) { // [bser, {...}]
                    for (const [identityType, identities] of Object.entries(identityTypes ?? {})) { // [id, {...}]
                        for (const [identity, entry] of Object.entries(identities ?? {})) { // [myId, {...}]
                            if (!entry) continue;
                            result.push({
                                site: site as Site,
                                boardId,
                                identityType: identityType as IdentityType,
                                identity,
                                ...entry,
                            });
                        }
                    }
                }
            }

            return result;
        }

        memoStorage.getValue().then((value) => setMemoItemList(flatMemoList(value)));

        const unwatch = memoStorage.watch((newValue) => {
            setMemoItemList(flatMemoList(newValue));
        });

        return () => unwatch();
    }, []);

    if (!memoItemList) return;

    const sortedList = useMemo(() => {
        const sorted = [...memoItemList].sort((a, b) => {
            if (sort.key === 'status') {
                return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
            }
            return a[sort.key].localeCompare(b[sort.key]);
        });

        return sort.direction === 'asc' ? sorted : sorted.reverse();
    }, [memoItemList, sort]);

    const handleSort = (key: SortKey) => {
        setSort((prev) =>
            prev.key === key
                ? { key, direction: prev.direction === 'desc' ? 'asc' : 'desc' }
                : { key, direction: 'desc' },
        );
    }

    return (
        <div className="h-full w-full">
            <div className="flex gap-x-3 mb-2 items-center">
                <div className="flex gap-x-2 items-center">
                    <button
                        onClick={exportMemoBackup}
                        className="rounded border border-zinc-400 px-2 py-1 hover:border-[rgb(177,195,253)] hover:bg-[rgba(177,195,253,0.15)] cursor-pointer flex items-center"
                    >
                        내보내기
                    </button>
                    <input
                        id="memo-import-input"
                        className="hidden"
                        type="file"
                        accept="application/json"
                        onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;

                            const result = parseMemoBackup(await file.text());
                            if (!result) return;
                            setPending(result);
                        }}
                    />
                    <label
                        htmlFor="memo-import-input"
                        className="rounded border border-zinc-400 px-2 py-1 hover:border-[rgb(177,195,253)] hover:bg-[rgba(177,195,253,0.15)] cursor-pointer flex items-center"
                    >
                        가져오기
                    </label>
                </div>
                <span className="mr-2">
                    {sortedList?.length}명
                </span>
            </div>
            <div className="h-[85%] w-full overflow-y-auto relative scrollbar-gutter-stable">
                <table className="w-full border-collapse table-fixed">
                    <colgroup>
                        {COLUMNS.map((col) => (
                            <col key={col.key} className={col.widthClass} />
                        ))}
                        {/* 메모 칸 */}
                        <col className="w-[20%]" />
                        {/* 삭제 칸 */}
                        <col className="w-[5%]" />
                    </colgroup>
                    <thead className="sticky top-0 z-10 bg-white">
                        <tr className="">
                            {COLUMNS.map((col) => {
                                const isActive = sort.key === col.key;

                                return (
                                    <th
                                        key={col.key}
                                        scope="col"
                                        aria-sort={isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                                        className="cursor-pointer select-none px-2 py-1 text-center font-bold text-[14px]"
                                        onClick={() => handleSort(col.key)}
                                    >
                                        <div className="flex items-center gap-x-1">
                                            <span>{col.label}</span>
                                            {isActive && (
                                                <span
                                                    className={`text-[8px] transition-transform duration-200 ${sort.direction === 'asc' ? '' : 'rotate-180'}`}>
                                                    ▲
                                                </span>
                                            )}
                                        </div>
                                    </th>
                                );
                            })}
                            <th scope="col" className="px-2 py-1 text-center font-bold text-[14px]">
                                메모
                            </th>
                            <th />
                        </tr>
                    </thead>
                    <tbody>
                        {sortedList.length === 0 ? (
                            <tr>
                                <td colSpan={COLUMNS.length + 2} className="h-64">
                                    <div className="flex h-full items-center justify-center text-zinc-400 text-[20px] font-bold">
                                        메모가 없습니다.
                                    </div>
                                </td>
                            </tr>
                        ) : sortedList.map((item, idx) => {
                            const memoDateObj = new Date(item.time);
                            const memoDate = memoDateObj.toLocaleDateString('sv-SE');
                            const memoTime = memoDateObj.toLocaleTimeString('en-GB');

                            // const colBgColor = idx % 2 === 0 ? 'bg-gray-200' : ''
                            const colBgColor = MEMO_STATUS_OPTIONS[item.status].postBg;
                            const colBorderColor = MEMO_STATUS_OPTIONS[item.status].color;


                            return (
                                <tr
                                    key={`${item.site}-${item.boardId}-${item.identityType}-${item.identity}`}
                                    className={`text-[13px]`}
                                >
                                    <td className="px-2 py-1"
                                        style={{
                                            backgroundColor: colBgColor,
                                            boxShadow: `inset 0 0 0 1px ${colBorderColor}`,
                                        }}
                                    />
                                    <td className="px-2 py-1">{item.site}</td>
                                    <td className="px-2 py-1 truncate" title={item.boardId}>{item.boardId === ALL_BOARD_ID ? '전체' : item.boardId}</td>
                                    <td className="px-2 py-1 truncate" title={item.identity}>{item.identity}</td>
                                    <td className="px-2 py-1 text-[12px]">{item.gameId}</td>
                                    <td className="px-2 py-1" title={`${memoDate} ${memoTime}`}>
                                        {memoDate}
                                    </td>
                                    <td className="px-2 py-1 truncate" title={item.memo}>{item.memo}</td>
                                    <td className="px-2 py-1 truncate cursor-pointer hover:text-black text-gray-500"
                                        onClick={() => deleteMemo(
                                            item.site,
                                            item.boardId,
                                            item.identityType,
                                            item.identity
                                        )}>
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                        </svg>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
                {pending && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
                        <div className="bg-white text-[12px] shadow-xl border border-[#666] w-100">
                            <div className="p-4 flex flex-col items-center justify-center gap-y-1">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-12">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0-3-3m3 3 3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
                                </svg>
                                <span className="text-[16px] font-bold">
                                    {pending.count}건의 메모를 불러왔습니다.
                                </span>
                            </div>
                            <div className="flex flex-col gap-2 px-6 pb-4">
                                <button
                                    onClick={async () => {
                                        await mergeMemoBackup(pending.data);
                                        setPending(null);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-[#b1c3fd] bg-[rgba(177,195,253,0.15)] px-4 py-3 text-left transition-colors hover:bg-[rgba(177,195,253,0.28)]"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.8}
                                        stroke="currentColor"
                                        className="size-7 shrink-0 text-[#2563eb]"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M8.25 7.5V6A2.25 2.25 0 0 1 10.5 3.75h7.25A2.25 2.25 0 0 1 20 6v7.25a2.25 2.25 0 0 1-2.25 2.25H16.5m-8.25 3H5A2.25 2.25 0 0 1 2.75 16.25V9A2.25 2.25 0 0 1 5 6.75h7.25A2.25 2.25 0 0 1 14.5 9v7.25a2.25 2.25 0 0 1-2.25 2.25H8.25Z"
                                        />
                                    </svg>
                                    <span className="min-w-0">
                                        <span className="block text-[15px] font-bold text-zinc-900">
                                            병합해서 가져오기
                                        </span>
                                        <span className="mt-0.5 block font-normal leading-5 text-zinc-600">
                                            기존 메모는 유지하고, 겹치지 않는 메모만 추가합니다.
                                        </span>
                                    </span>
                                </button>

                                <button
                                    onClick={async () => {
                                        await applyMemoBackup(pending.data);
                                        setPending(null);
                                    }}
                                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-left transition-colors hover:bg-red-100"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.8}
                                        stroke="currentColor"
                                        className="size-7 shrink-0 text-red-600"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
                                        />
                                    </svg>
                                    <span className="min-w-0">
                                        <span className="block text-[15px] font-bold">
                                            덮어쓰기
                                        </span>
                                        <span className="mt-0.5 block font-normal leading-5 text-zinc-600">
                                            기존 메모를 모두 삭제하고, 가져온 메모로 교체합니다.
                                        </span>
                                    </span>
                                </button>
                                <button
                                    onClick={() => setPending(null)}
                                    className="w-full cursor-pointer rounded-lg border border-zinc-300 bg-white px-4 py-2.5 font-bold text-zinc-700 transition-colors hover:bg-zinc-100"
                                >
                                    취소
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default MemoList