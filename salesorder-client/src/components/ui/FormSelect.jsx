/**
 * Reusable Form Select (Dropdown) component with Tailwind CSS utility classes.
 * Used in Screen 1 (Sales Order form) for Customer Name, Item Code, Description dropdowns.
 */
export default function FormSelect({
  id,
  label,
  value,
  onChange,
  options = [],
  placeholder = '— Select —',
  required = false,
  className = '',
  selectClassName = '',
  inline = false,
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
        <select
          id={id}
          value={value}
          onChange={onChange}
          required={required}
          className={`w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-700
            cursor-pointer outline-none transition-all duration-200
            focus:border-primary-500 focus:ring-2 focus:ring-primary-100
            appearance-none bg-no-repeat bg-[right_12px_center]
            bg-[url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%239ca3af' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")]
            pr-9 ${selectClassName}`}
        >
          <option value="">{placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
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
      <select
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        className={`w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-md text-sm text-gray-700
          cursor-pointer outline-none transition-all duration-200
          focus:border-primary-500 focus:ring-2 focus:ring-primary-100
          appearance-none bg-no-repeat bg-[right_12px_center]
          bg-[url("data:image/svg+xml,%3Csvg width='12' height='8' viewBox='0 0 12 8' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1.5L6 6.5L11 1.5' stroke='%239ca3af' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")]
          pr-9 ${selectClassName}`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
