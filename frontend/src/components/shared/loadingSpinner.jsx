
export default function LoadingSpinner({
  size = "md",
  label = "Loading...",
}) {
  const sizes = {
    sm: "h-5 w-5 border-2",
    md: "h-8 w-8 border-[3px]",
    lg: "h-12 w-12 border-4",
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3"
    >
      <div
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-green-100 border-t-green-700`}
      />
      <span className="text-sm text-gray-500">{label}</span>
    </div>
  );
}
