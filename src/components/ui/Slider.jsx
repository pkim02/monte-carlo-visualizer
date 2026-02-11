import './Slider.css';

export function Slider({ label, min, max, step = 1, value, onChange }) {
  return (
    <div className="slider">
      <div className="slider__header">
        <span className="slider__label">{label}</span>
        <span className="slider__value">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="slider__input"
      />
    </div>
  );
}
