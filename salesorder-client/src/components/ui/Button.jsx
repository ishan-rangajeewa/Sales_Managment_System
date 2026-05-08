/**
 * Reusable Button component with Tailwind CSS utility classes.
 * Variants: primary, secondary, danger, ghost
 * Sizes: sm, md, lg
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  type = 'button',
  onClick,
  className = '',
  id,
  title,
}) {
  const base =
    'inline-flex items-center gap-2 font-semibold rounded-md transition-all duration-200 cursor-pointer whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-offset-1';

  const variants = {
    primary:
      'bg-primary-600 text-white shadow-md hover:bg-primary-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 focus:ring-primary-500',
    secondary:
      'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 hover:border-primary-300 focus:ring-primary-500',
    danger:
      'bg-danger-50 text-danger-700 border border-red-200 hover:bg-red-100 focus:ring-red-500',
    ghost:
      'bg-transparent text-primary-600 hover:bg-primary-50 focus:ring-primary-500',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3 text-base',
  };

  const disabledClass = disabled ? 'opacity-50 cursor-not-allowed !translate-y-0' : '';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      id={id}
      title={title}
      className={`${base} ${variants[variant]} ${sizes[size]} ${disabledClass} ${className}`}
    >
      {children}
    </button>
  );
}
