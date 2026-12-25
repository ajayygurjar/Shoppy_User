// Plus and minus buttons around a number.
const Stepper = ({ value, max, onChange }) => {
  return (
    <div className="stepper">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <i className="bi bi-dash-lg" />
      </button>
      <span>{value}</span>
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <i className="bi bi-plus-lg" />
      </button>
    </div>
  );
};

export default Stepper;
