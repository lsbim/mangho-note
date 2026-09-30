
interface ToggleSwitchProps {
    checked: boolean;
    onToggle?: () => void;
}

const ToggleSwitch = ({ checked, onToggle }: ToggleSwitchProps) => {
    
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={onToggle}
            className="relative h-6 w-11 shrink-0 cursor-pointer overflow-hidden rounded-full bg-gray-300"
        >
            {/* on 상태 배경 */}
            <span className="absolute inset-0 bg-[#6c79c2]" />

            {/* off 상태 배경 */}
            <span
                className="absolute inset-0 origin-right bg-gray-300 transition-transform duration-200 ease-out"
                style={{ transform: checked ? 'scaleX(0)' : 'scaleX(1)' }}
            />

            {/* 손잡이 */}
            <span
                className="absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-out"
                style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
            />
        </button>
    )
}

export default ToggleSwitch