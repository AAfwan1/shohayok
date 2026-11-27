
import {
  FiEye,
  FiEyeOff,
  FiLock,
  FiAlertCircle,
  FiCheckCircle,
  FiX,
} from "react-icons/fi";

export function Feedback({ message, type, onClose }) {
  if (!message) return null;

  const success = type === "success";

  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
        success
          ? "border-green-200 bg-green-50 text-green-800"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {success ? (
        <FiCheckCircle className="mt-0.5 shrink-0 text-lg" />
      ) : (
        <FiAlertCircle className="mt-0.5 shrink-0 text-lg" />
      )}

      <p className="flex-1 leading-5">{message}</p>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close message"
        className="opacity-60 transition hover:opacity-100"
      >
        <FiX />
      </button>
    </div>
  );
}

export function TextInput({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  icon: Icon,
  autoComplete,
  hint,
  disabled = false,
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-xs font-bold text-[#25392e]"
      >
        {label}
      </label>

      <div className="group relative">
        {Icon && (
          <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ba99f] transition group-focus-within:text-[#176b45]" />
        )}

        <input
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          className="w-full rounded-xl border border-[#e4eae4] bg-[#fbfcfa] py-3.5 pl-11 pr-4 text-sm text-[#153b29] outline-none transition placeholder:text-[#aab5ac] hover:border-[#b8c9bc] focus:border-[#176b45] focus:bg-white focus:ring-4 focus:ring-[#176b45]/10 disabled:opacity-60"
        />
      </div>

      {hint && (
        <p className="mt-1.5 text-[11px] text-[#91a096]">{hint}</p>
      )}
    </div>
  );
}

export function PasswordInput({
  label,
  name,
  value,
  onChange,
  visible,
  onToggle,
  placeholder = "Enter your password",
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-xs font-bold text-[#25392e]"
      >
        {label}
      </label>

      <div className="group relative">
        <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ba99f] transition group-focus-within:text-[#176b45]" />

        <input
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete="new-password"
          className="w-full rounded-xl border border-[#e4eae4] bg-[#fbfcfa] py-3.5 pl-11 pr-12 text-sm text-[#153b29] outline-none transition placeholder:text-[#aab5ac] hover:border-[#b8c9bc] focus:border-[#176b45] focus:bg-white focus:ring-4 focus:ring-[#176b45]/10"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9ba99f] transition hover:text-[#176b45]"
        >
          {visible ? <FiEyeOff /> : <FiEye />}
        </button>
      </div>
    </div>
  );
}
