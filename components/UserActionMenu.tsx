import { useEffect, useRef, useState } from 'react';

interface MenuItem {
    label: string;
    onClick: () => void;
}

interface OpenParams {
    top: number;
    left: number;
    items: MenuItem[];
}

let triggerOpen: ((params: OpenParams) => void) | null = null;

export function requestOpenUserActionMenu(params: OpenParams) {
    triggerOpen?.(params);
}

const UserActionMenu = () => {
    const [state, setState] = useState<OpenParams | null>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        triggerOpen = (params) => {
            const left = Math.min(params.left, window.innerWidth - 160);
            setState({ ...params, left: Math.max(left, 8) });
        };
        return () => { triggerOpen = null; };
    }, []);

    useEffect(() => {
        if (!state) return;

        function handleOutsideClick(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setState(null);
            }
        }
        function handleEscape(e: KeyboardEvent) {
            if (e.key === 'Escape') setState(null);
        }

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [state]);

    if (!state) return null;

    return (
        <div
            ref={menuRef}
            className="absolute z-9999 w-35 rounded border border-gray-300 bg-[#f3f3f3] text-[12px] first:border-none"
            style={{ top: state.top, left: state.left }}
        >
            {state.items.map((item, idx) => (
                <a
                    key={idx}
                    className="relative flex items-center w-full px-2 h-6.75 cursor-pointer text-left hover:underline text-[#333] border-t border-[#CCC]"
                    onMouseDown={(e) => {
                        e.stopPropagation();
                    }}
                    onClick={() => {
                        item.onClick();
                        setState(null);
                    }}
                >
                    {item.label}
                    <span className="absolute text-[8px] right-1.5">
                        ▶
                    </span>
                </a>
            ))}
        </div>
    );
};

export default UserActionMenu;