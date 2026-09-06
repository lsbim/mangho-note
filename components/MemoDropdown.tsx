import type { MemoStatus } from "@/types/memoType";
import { useState } from "react";

const STATUS_OPTIONS = {
  good: {
    label: "좋음",
    color: "#6B9E5A",
  },
  normal: {
    label: "보통",
    color: "#B89B45",
  },
  bad: {
    label: "표독",
    color: "#A45B5B",
  },
} as const;

interface MemoDropdownProps {
  value: MemoStatus;
  onChange: (value: MemoStatus) => void;
}

const MemoDropdown = ({
  value,
  onChange,
}: MemoDropdownProps) => {
  const [open, setOpen] = useState(false);

  const current = STATUS_OPTIONS[value];

  return (
    <div className="relative w-25 h-full">
      <button
        type="button"
        className="flex overflow-hidden relative w-full h-full items-center justify-between rounded-sm bg-white cursor-pointer outline-none pl-2 pr-1"
        onClick={() => setOpen((prev) => !prev)}>
        <div className="flex items-center gap-2 w-full">
          <div
            className="h-full w-full rounded-sm absolute left-0 top-0 opacity-70"
            style={{ backgroundColor: current.color }} />
          <span className="whitespace-nowrap z-20 font-bold">
            {current.label}
          </span>
        </div>

        <span className="text-[12px]">▼</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-10 mt-1 w-full overflow-hidden rounded-sm bg-white shadow-lg">
          {(Object.keys(STATUS_OPTIONS) as MemoStatus[]).map((status) => {
            const option = STATUS_OPTIONS[status];

            return (
              <button
                key={status}
                type="button"
                className="flex w-full items-center gap-2 p-2 hover:bg-gray-100 relative cursor-pointer"
                onClick={() => {
                  onChange(status);
                  setOpen(false);
                }}>
                <div
                  className="h-full w-full absolute left-0 top-0 opacity-50"
                  style={{ backgroundColor: option.color }} />
                <span className="whitespace-nowrap z-20 font-bold">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default MemoDropdown;