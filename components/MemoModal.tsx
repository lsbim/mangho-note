// components/MemoModal.tsx
import { getBoardName } from '@/utils/site';
import { useState, useEffect } from 'react';

let triggerOpen: (() => void) | null = null;

export function requestOpenMemoModal() {
    triggerOpen?.();
}

const MemoModal = () => {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        triggerOpen = () => setOpen(true);
        return () => { triggerOpen = null; };
    }, []);

    if (!open) return null;

    const boardCategory = getSite() === 'dcinside' ? '갤러리' : '채널';

    const handleModalClose = () => setOpen(false)

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-9999"
            onClick={handleModalClose}
        >
            <div
                className="bg-white rounded-sm p-6 w-100 text-[12px] flex flex-col gap-y-2 relative pb-16 overflow-hidden shadow-lg border border-[#666]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex flex-col gap-y-1">
                    <span className="font-bold">
                        현재 {boardCategory}
                    </span>
                    <input
                        className="w-full border border-gray-300 rounded-md p-2 outline-none"
                        type="text"
                        placeholder="메모를 입력하세요."
                        maxLength={30}
                    />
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