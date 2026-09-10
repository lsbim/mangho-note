import React from 'react'
import * as RadixToast from '@radix-ui/react-toast';

export const TOAST_TYPE = {
    success: { color: '#009E73', icon: '✓' },
    error: { color: '#E3322D', icon: '✕' },
    info: { color: '#56B4E9', icon: 'ℹ' },
} as const;

export type ToastType = keyof typeof TOAST_TYPE;

interface ToastItem {
    id: number;
    message: string;
    type: ToastType;
}

let addToast: ((message: string, variant: ToastType) => void) | null = null;
let nextId = 0;

export function showToast(message: string, variant: ToastType = 'info') {
    addToast?.(message, variant);
}

const Toast = () => {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    useEffect(() => {
        addToast = (message, type) => {
            const id = nextId++;
            setToasts((prev) => [...prev, { id, message, type }]);
        };
        return () => { addToast = null; };
    }, []);

    const removeToast = (id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <RadixToast.Provider
            swipeDirection="right"
            duration={100000}>
            {toasts.map((toast) => {
                const { color, icon } = TOAST_TYPE[toast.type];
                return (
                    <RadixToast.Root
                        key={toast.id}
                        className="flex items-center gap-2 rounded-md border-l-5 bg-white px-4 py-3 text-[13px] shadow-lg"
                        style={{
                            borderLeftColor: color,
                            backgroundColor: `color-mix(in srgb, ${color} 15%, white)`
                        }}
                        onOpenChange={(open) => {
                            if (!open) removeToast(toast.id);
                        }}>
                        <span
                            className="text-[16px]"
                            style={{ color }}>
                            {icon}
                        </span>
                        <RadixToast.Description>
                            {toast.message}
                        </RadixToast.Description>
                    </RadixToast.Root>
                );
            })}
            <RadixToast.Viewport
                className="fixed bottom-6 left-1/2 z-9999 flex -translate-x-1/2 flex-col gap-2 outline-none" />
        </RadixToast.Provider>
    )
}

export default React.memo(Toast)