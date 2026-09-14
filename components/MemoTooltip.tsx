import { getSettings } from "@/highlight/settingCache";

interface TooltipState {
    visible: boolean;
    content: string;
    top: number;
    left: number;
}

const MemoTooltip = () => {

    const [tooltip, setTooltip] = useState<TooltipState>({
        visible: false,
        content: '',
        top: 0,
        left: 0,
    });

    useEffect(() => {
        function handleMouseOver(e: MouseEvent) {
            if (!getSettings().tooltipEnabled) return;

            const target = (e.target as HTMLElement)?.closest<HTMLElement>('[data-mangho-memo]');
            if (!target) return;

            const text = target.dataset.manghoMemoText;
            if (!text) return;

            const rect = target.getBoundingClientRect();
            const left = Math.max(Math.min(rect.left, window.innerWidth - 248), 8);

            setTooltip({
                visible: true,
                content: text,
                top: rect.bottom + 4, // 게시물 하단에 출력
                left,
            });
        }

        function handleMouseOut(e: MouseEvent) {
            const target = (e.target as HTMLElement)?.closest<HTMLElement>('[data-mangho-memo]');
            if (!target) return;

            const related = e.relatedTarget as HTMLElement | null;
            if (related && target.contains(related)) return;

            setTooltip((prev) => ({ ...prev, visible: false }));
        }

        function handleScroll() {
            setTooltip((prev) => ({ ...prev, visible: false }));
        }

        document.body.addEventListener('mouseover', handleMouseOver);
        document.body.addEventListener('mouseout', handleMouseOut);
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            document.body.removeEventListener('mouseover', handleMouseOver);
            document.body.removeEventListener('mouseout', handleMouseOut);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    if (!tooltip.visible) return null;

    return (
        <div
            className="fixed z-999999 max-w-60 whitespace-pre-line rounded bg-zinc-950 px-2 py-1 text-[12px] leading-snug text-white pointer-events-none opacity-90"
            style={{ top: tooltip.top, left: tooltip.left }}
        >
            {tooltip.content}
        </div>
    )
}

export default MemoTooltip