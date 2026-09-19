interface SliderProps {
    value: number;
    min: number;
    max: number;
    step: number;
    typeText?: string;
    onChange: (value: number) => void;
    disabled: boolean;
}

const Slider = ({
    value,
    min,
    max,
    step,
    typeText = '',
    onChange,
    disabled = true,
}: SliderProps) => {
    console.log('Slider', { value, disabled });
    return (
        <div className="flex w-full items-center gap-x-2">
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="w-full cursor-pointer accent-[#6c79c2]"
                disabled={disabled}
            />

            <span className="min-w-15 text-right text-[13px]">
                {value}{typeText}
            </span>
        </div>
    );
};

export default Slider;