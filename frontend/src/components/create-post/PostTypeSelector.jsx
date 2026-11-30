
"use client";

const TYPES = [
  {
    value: "event",
    label: "Event",
    detail: "Create a community activity people can attend or volunteer for.",
  },
  {
    value: "donation_request",
    label: "Donation Request",
    detail: "Request financial support for a person, family, or cause.",
  },
];

export default function PostTypeSelector({ value, onChange, disabled }) {
  return (
    <div>
      <label className="form-label">
        What would you like to create?
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        {TYPES.map((item) => (
          <button
            type="button"
            key={item.value}
            disabled={disabled}
            onClick={() => onChange(item.value)}
            className={`rounded-xl border p-4 text-left transition ${
              value === item.value
                ? "border-[#176b45] bg-[#f0f6f0] ring-1 ring-[#176b45]"
                : "border-[#e6ebe5] hover:border-[#b8cbb9]"
            }`}
          >
            <span className="block text-sm font-extrabold text-[#153b29]">
              {item.label}
            </span>

            <span className="mt-2 block text-[11px] leading-5 text-[#748078]">
              {item.detail}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
