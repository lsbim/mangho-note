import { memoStorage } from '@/storage/memoStorage';
import type { IdentityType, MemoStatus, MemoStorage, Site } from '@/types/memoType';
import { memo } from 'react';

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

const MemoList = () => {

    const [memoItemList, setMemoItemList] = useState<MemoListItem[]>([]);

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

    return (
        <div className="">
            <div className="flex flex-col">
                {memoItemList.map((memo, index) => {

                    const memoDateObj = new Date(memo.time);

                    const memoDate = memoDateObj.toLocaleDateString('sv-SE'); // 2026-09-12
                    const memoTime = memoDateObj.toLocaleTimeString('en-GB'); // 04:45:27

                    return (
                        <div
                            key={`memo_list_${index}`}
                            className="flex gap-x-1">
                            <span>
                                {memo.site}
                            </span>
                            <span>
                                {memo.boardId}
                            </span>
                            <span>
                                {memo.identity}
                            </span>
                            <span>
                                {memo.gameId}
                            </span>
                            <span>
                                {memo.memo}
                            </span>
                            <span title={memoTime}>
                                {memoDate}
                            </span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default MemoList