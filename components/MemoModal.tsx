// components/MemoModal.tsx
import { addMemo, ALL_BOARD_ID, memoStorage } from '@/storage/memoStorage';
import type { identityData, IdentityType, MemoEntry, MemoStatus } from '@/types/memoType';
import { useEffect, useState } from 'react';

let triggerOpen: ((params: identityData) => void) | null = null;

export function requestOpenMemoModal(params: identityData) {
    triggerOpen?.(params);
}

type MemoScope = 'board' | 'all';

const MemoModal = () => {
    const [open, setOpen] = useState<boolean>(false);
    const [identity, setIdentity] = useState<string>('');
    const [identityType, setIdentityType] = useState<IdentityType>('id');
    const [gameId, setGameId] = useState<string>('');
    const [memoInput, setMemoInput] = useState<string>('');
    const [memoStatus, setMemoStatus] = useState<MemoStatus>("yellow");
    const [scope, setScope] = useState<MemoScope>('board');
    const [records, setRecords] = useState<{ board?: MemoEntry; all?: MemoEntry }>({});

    const site = getSite();
    const boardId = getBoardId();

    const fillForm = (entry?: MemoEntry) => {
        setMemoInput(entry?.memo ?? '');
        setMemoStatus(entry?.status ?? 'yellow');
        setGameId(entry?.gameId ?? '');
    };

    const handleScopeChange = (next: MemoScope) => {
        setScope(next);
        fillForm(records[next]);
    };

    useEffect(() => {
        triggerOpen = async (params: identityData) => {
            setIdentity(params.identity ?? '');
            setIdentityType(params.identityType)

            setMemoInput('');
            setMemoStatus('yellow');
            setGameId('')

            if (!params.identity || !boardId || !site) {
                setRecords({});
                setScope('board');
                setOpen(true);
                return;
            }

            const data = await memoStorage.getValue();

            const board = data[site]?.[boardId]?.[params.identityType]?.[params.identity];
            const all = data[site]?.[ALL_BOARD_ID]?.[params.identityType]?.[params.identity];

            setRecords({ board, all });

            const initialScope: MemoScope = !board && all ? 'all' : 'board';
            setScope(initialScope);
            fillForm(initialScope === 'all' ? all : board);
            setOpen(true);
        };


        return () => {
            triggerOpen = null;
        };
    }, []);

    if (!open) return null;

    const boardCategory = site === 'dcinside' ? '갤러리' : '채널';

    const handleModalClose = () => setOpen(false)

    const handleAddMemo = async () => {

        const trimmedIdentity = identity.trim();
        const trimmedGameId = gameId.trim();
        const trimmedMemo = memoInput.trim();

        if (!trimmedIdentity) {
            showToast('아이디를 입력해주세요.', 'error');
            return;
        }
        if (!trimmedMemo) {
            showToast('메모를 입력해주세요.', 'error');
            return;
        }
        if (!trimmedGameId) {
            showToast('게임 아이디를 입력해주세요.', 'error');
            return;
        }
        if (!trimmedIdentity || !boardId || !site) return;

        await addMemo({
            site,
            boardId: scope === 'all' ? ALL_BOARD_ID : boardId,
            identityType,
            identity: trimmedIdentity,
            memo: trimmedMemo,
            gameId: trimmedGameId,
            status: memoStatus,
        }).then(() => {
            showToast(`${gameId} 메모가 등록되었습니다.`, 'success')
        }).catch(() => {
            showToast(`${gameId} 메모 등록에 실패했습니다.`, 'error')
        });

        setOpen(false);
        setIdentity('')
        setIdentityType('id')
        setGameId('')
        setMemoInput('')
        setMemoStatus('yellow')
    };

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-9999"
            onMouseDown={(e) => {
                // currentTarget 비교를 안하면 모달 내부 클릭 시 닫힘
                if (e.target === e.currentTarget) {
                    handleModalClose();
                }
            }}
        >
            <div
                className="bg-white w-100 text-[12px] flex flex-col gap-y-1 relative pb-16 shadow-lg border border-[#666]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-4 py-1.5 font-bold text-[13px] border-b border-[#666]">
                    <div className="flex gap-x-2 items-center">
                        <input
                            max={16}
                            spellCheck={false}
                            placeholder="대상을 입력하세요."
                            className="outline-none border border-gray-300 rounded-sm w-25 py-0.5 px-2"
                            onChange={(e) => setIdentity(e.target.value)}
                            value={identity}
                            onKeyDown={(e) => e.stopPropagation()}
                        />
                        <span className="min-w-6">
                            메모
                        </span>
                        {site === 'arca' && (
                            <span className="text-[11px] font-normal flex-1 text-gray-600">
                                닉네임 변경 시 메모가 끊길 수 있습니다.
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex flex-col gap-y-1 p-4">
                    <div className="flex text-[12px] font-bold">
                        {([['board', `현재 ${boardCategory}`], ['all', `전체 ${boardCategory}`]] as const).map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => handleScopeChange(key)}
                                className={`flex-1 py-1 cursor-pointer ${scope === key ? 'bg-[#6c79c2] text-white' : 'bg-[#EEE] hover:brightness-90'}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                    <div className="flex gap-x-1 h-8.75">
                        <MemoDropdown
                            value={memoStatus}
                            onChange={setMemoStatus}
                        />
                        <input
                            className="w-full border border-gray-300 rounded-sm p-2 outline-none"
                            type="text"
                            placeholder="메모를 입력하세요."
                            maxLength={30}
                            onChange={(e) => setMemoInput(e.target.value)}
                            value={memoInput}
                            onKeyDown={(e) => e.stopPropagation()}
                        />
                    </div>
                </div>
                <div className="flex flex-col gap-y-1 p-4">
                    <div className="flex gap-x-1 items-center">
                        <span className="font-bold">
                            게임 아이디
                        </span>
                        <span className="text-[11px] text-gray-600">
                            복사할 수 있습니다.
                        </span>
                    </div>
                    <input
                        className="w-full border border-gray-300 rounded-sm p-2 outline-none"
                        type="text"
                        placeholder="게임 아이디를 입력하세요."
                        maxLength={16}
                        onChange={(e) => setGameId(e.target.value)}
                        value={gameId}
                        onKeyDown={(e) => e.stopPropagation()}
                    />
                </div>
                <div className="absolute bottom-0 left-0 w-full font-bold text-[13px]">
                    <button
                        className="p-2 w-[50%] bg-[#6c79c2] text-white cursor-pointer hover:brightness-90"
                        onClick={handleAddMemo}
                    >
                        등록
                    </button>
                    <button
                        className="p-2 w-[50%] bg-[#AAA] cursor-pointer hover:brightness-90"
                        onClick={handleModalClose}>
                        닫기
                    </button>
                </div>
            </div>
        </div>
    );
}

export default MemoModal;