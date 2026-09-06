// components/MemoModal.tsx
import type { MemoStatus } from '@/types/memoType';
import { useEffect, useState } from 'react';

let triggerOpen: ((identity: string | undefined) => void) | null = null;


export function requestOpenMemoModal(identity: string | undefined) {
    triggerOpen?.(identity);
}

const MemoModal = () => {
    const [open, setOpen] = useState<boolean>(false);
    const [identity, setIdentity] = useState<string>('');
    const [memoInput, setMemoInput] = useState<string>('');
    const [memoStatus, setMemoStatus] = useState<MemoStatus>("normal");

    useEffect(() => {
        triggerOpen = (identity) => {
            setOpen(true)
            setIdentity(identity ?? '');
        };

        return () => {
            triggerOpen = null;
        };
    }, []);

    if (!open) return null;

    const boardCategory = getSite() === 'dcinside' ? '갤러리' : '채널';

    const handleModalClose = () => setOpen(false)

    console.log(identity)

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-9999"
            onClick={handleModalClose}
        >
            <div
                className="bg-white w-100 text-[12px] flex flex-col gap-y-1 relative pb-16 shadow-lg border border-[#666]"
                onClick={(e) => e.stopPropagation()}>
                <div className="px-4 py-1.5 font-bold text-[13px] border-b border-[#666]">
                    <span>
                        {identity} 메모
                    </span>
                </div>
                <div className="flex flex-col gap-y-1 p-6">
                    <span className="font-bold">
                        현재 {boardCategory}
                    </span>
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
                        />
                    </div>
                </div>
                <div className="absolute bottom-0 left-0 w-full font-bold text-[13px]">
                    <button
                        className="p-2 w-[50%] bg-[#AAA] cursor-pointer hover:brightness-90"
                        onClick={handleModalClose}>
                        닫기
                    </button>
                    <button
                        className="p-2 w-[50%] bg-[#6c79c2] cursor-pointer hover:brightness-90"
                    >
                        등록
                    </button>
                </div>
            </div>
        </div>
    );
}

export default MemoModal;