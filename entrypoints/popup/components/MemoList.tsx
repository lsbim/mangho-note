import { memoStorage } from '@/storage/memoStorage';
import type { IdentityType, MemoStatus, Site } from '@/types/memoType';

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

type SortKey = 'site' | 'boardId' | 'identity' | 'gameId' | 'time';

const COLUMNS: { key: SortKey; label: string; widthClass: string }[] = [
    { key: 'site', label: '사이트', widthClass: 'w-[14%]' },
    { key: 'boardId', label: '게시판', widthClass: 'w-[14%]' },
    { key: 'identity', label: '아이디', widthClass: 'w-[20%]' },
    { key: 'gameId', label: '인게임', widthClass: 'w-[15%]' },
    { key: 'time', label: '등록일', widthClass: 'w-[17%]' },
];

const MemoList = () => {

    const [memoItemList, setMemoItemList] = useState<MemoListItem[]>([]);
    const [sort, setSort] = useState<{ key: SortKey; direction: 'asc' | 'desc' }>({
        key: 'time',
        direction: 'desc',
    });

    useEffect(() => {
        memoStorage.getValue().then((value) => {
            const result: MemoListItem[] = [];

            for (const [site, boards] of Object.entries(value)) { // [dcinside, {...}]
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

            setMemoItemList(result);
        });
    }, []);

    if (!memoItemList) return;

    const sortedList = useMemo(() => {
        const sorted = [...memoItemList].sort((a, b) =>
            a[sort.key].localeCompare(b[sort.key]),
        );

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
        <div className="h-full w-full flex flex-col">
            <div>

            </div>

            <div className="h-[60%] overflow-y-auto relative">
                <table className="w-full border-collapse text-sm table-fixed">
                    <colgroup>
                        {COLUMNS.map((col) => (
                            <col key={col.key} className={col.widthClass} />
                        ))}
                        {/* 메모 칸 */}
                        <col className="w-[20%]" />
                    </colgroup>
                    <thead className="sticky top-0 z-10 bg-white">
                        <tr className="border-b">
                            {COLUMNS.map((col) => {
                                const isActive = sort.key === col.key;

                                return (
                                    <th
                                        key={col.key}
                                        scope="col"
                                        aria-sort={isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
                                        className="cursor-pointer select-none px-2 py-1 text-left font-bold text-[14px]"
                                        onClick={() => handleSort(col.key)}
                                    >
                                        <div className="flex items-center gap-x-1">
                                            <span>{col.label}</span>
                                            {isActive && (
                                                <span
                                                    className={`text-[8px] transition duration-200 ${sort.direction === 'asc' ? '' : 'rotate-180'}`}>
                                                    ▲
                                                </span>
                                            )}
                                        </div>
                                    </th>
                                );
                            })}
                            <th scope="col" className="px-2 py-1 text-left font-bold text-[14px]">
                                메모
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedList.map((item, idx) => {
                            const memoDateObj = new Date(item.time);
                            const memoDate = memoDateObj.toLocaleDateString('sv-SE');
                            const memoTime = memoDateObj.toLocaleTimeString('en-GB');

                            const colBgColor = idx % 2 === 0 ? 'bg-gray-200' : ''

                            return (
                                <tr
                                    key={`${item.site}-${item.boardId}-${item.identityType}-${item.identity}`}
                                    className={`text-[13px] ${colBgColor}`}
                                >
                                    <td className="px-2 py-1">{item.site}</td>
                                    <td className="px-2 py-1 truncate" title={item.boardId}>{item.boardId}</td>
                                    <td className="px-2 py-1 truncate">{item.identity}</td>
                                    <td className="px-2 py-1 text-[12px]">{item.gameId}</td>
                                    <td className="px-2 py-1" title={`${memoDate} ${memoTime}`}>
                                        {memoDate}
                                    </td>
                                    <td className="px-2 py-1 truncate" title={item.memo}>{item.memo}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default MemoList