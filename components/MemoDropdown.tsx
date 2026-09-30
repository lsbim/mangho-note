import { MEMO_STATUS_OPTIONS } from "@/highlight/memoHighlight";
import type { MemoStatus } from "@/types/memoType";
import { useState } from "react";

interface MemoDropdownProps {
  value: MemoStatus;
  onChange: (value: MemoStatus) => void;
}

const MemoDropdown = ({
  value,
  onChange,
}: MemoDropdownProps) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const current = MEMO_STATUS_OPTIONS[value];

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e: MouseEvent) => {
      if (!rootRef.current) return;
      if (!e.composedPath().includes(rootRef.current)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  return (
    <div ref={rootRef} className="relative w-25 h-full">
      <button
        type="button"
        className="flex overflow-hidden relative w-full h-full items-center justify-between rounded-sm bg-white cursor-pointer outline-none pl-2 pr-1"
        onClick={() => setOpen((prev) => !prev)}>
        <div className="flex items-center gap-2 w-full">
          <div
            className="h-full w-full rounded-sm absolute left-0 top-0 opacity-60"
            style={{ backgroundColor: current.color }} />
        </div>

        <span className="text-[12px]">▼</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-10 mt-0.5 w-full overflow-hidden rounded-sm bg-white shadow-lg">
          {(Object.keys(MEMO_STATUS_OPTIONS) as MemoStatus[]).map((status) => {
            const option = MEMO_STATUS_OPTIONS[status];

            return (
              <button
                key={`memo_status_${status}`}
                type="button"
                className="flex w-full items-center gap-2 h-5 hover:bg-gray-300 relative cursor-pointer"
                onClick={() => {
                  onChange(status);
                  setOpen(false);
                }}>
                <div
                  className="h-full w-full absolute left-0 top-0 opacity-50"
                  style={{ backgroundColor: option.color }} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MemoDropdown;