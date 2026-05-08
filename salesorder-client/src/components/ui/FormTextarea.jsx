/**
 * Reusable Form Textarea component with Tailwind CSS utility classes.
 * Used in Screen 1 (Sales Order form) for the Note field.
 */
export default function FormTextarea({
  id,
  label,
  value,
  onChange,
  placeholder = '',
  rows = 5,
  className = '',
  inline = false,
}) {
  if (inline) {
    return (
      <div className={`grid grid-cols-[130px_1fr] items-start gap-3 ${className}`}>
        <label
          htmlFor={id}
          className="text-sm font-semibold text-gray-600 whitespace-nowrap pt-2"
        >
          {label}
        </label>
        <textarea
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={rows}
          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-700
            placeholder-gray-400 outline-none transition-all duration-200 resize-y min-h-[100px]
            focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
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
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-md text-sm text-gray-700
          placeholder-gray-400 outline-none transition-all duration-200 resize-y min-h-[100px]
          focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
      />
    </div>
  );
}
