/**
 * Reusable Form Input component with Tailwind CSS utility classes.
 * Used in Screen 1 (Sales Order form).
 */
export default function FormInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  placeholder = '',
  required = false,
  className = '',
  inputClassName = '',
  inline = false,
  short = false,
  min,
  max,
  step,
}) {
  if (inline) {
    return (
      <div className={`grid grid-cols-[130px_1fr] items-center gap-3 ${className}`}>
        <label
          htmlFor={id}
          className="text-sm font-semibold text-gray-600 whitespace-nowrap"
        >
          {label}
        </label>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          min={min}
          max={max}
          step={step}
          className={`w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-700 
            placeholder-gray-400 outline-none transition-all duration-200
            focus:border-primary-500 focus:ring-2 focus:ring-primary-100
            ${short ? 'max-w-[180px]' : ''} ${inputClassName}`}
        />
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-semibold text-gray-500 uppercase tracking-wider"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        min={min}
        max={max}
        step={step}
        className={`w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-md text-sm text-gray-700
          placeholder-gray-400 outline-none transition-all duration-200
          focus:border-primary-500 focus:ring-2 focus:ring-primary-100 ${inputClassName}`}
      />
    </div>
  );
}
