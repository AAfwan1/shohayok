
"use client";

export default function DonationFields({ disabled, values = {} }) {
  return (
    <div className="rounded-xl border border-[#e6ebe5] p-4">
      <h3 className="mb-4 text-sm font-extrabold text-[#153b29]">
        Donation Information
      </h3>

      <div>
        <label htmlFor="goal" className="form-label">
          Fundraising goal (৳)
        </label>

        <input
          id="goal"
          name="goal"
          type="number"
          min="1"
          step="1"
          required
          defaultValue={values.goal ?? ""}
          disabled={disabled}
          className="form-field"
          placeholder="e.g. 50000"
        />
      </div>
    </div>
  );
}
