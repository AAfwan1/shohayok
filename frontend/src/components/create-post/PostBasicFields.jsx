
"use client";

const CATEGORIES = [
  "Community Support",
  "Medical",
  "Education",
  "Food and Essentials",
  "Environment",
  "Blood Donation",
  "Animal Welfare",
  "Other",
];

export default function PostBasicFields({
  type,
  category,
  setCategory,
  disabled,
  values = {},
}) {
  const isCustomCategory =
    category &&
    !CATEGORIES.includes(category);

  return (
    <>
      <div>
        <label htmlFor="title" className="form-label">
          {type === "event" ? "Event title" : "Request title"}
        </label>

        <input
          id="title"
          name="title"
          required
          maxLength={120}
          disabled={disabled}
          defaultValue={values.title || ""}
          className="form-field"
          placeholder={
            type === "event"
              ? "e.g. Community Food Distribution"
              : "e.g. Help a family with medical expenses"
          }
        />
      </div>

      <div>
        <label htmlFor="description" className="form-label">
          Description
        </label>

        <textarea
          id="description"
          name="description"
          required
          minLength={20}
          maxLength={5000}
          rows={6}
          disabled={disabled}
          defaultValue={values.description || ""}
          className="form-field resize-y"
          placeholder="Explain the purpose and details of your post..."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="category" className="form-label">
            Category
          </label>

          <select
            id="category"
            required
            value={isCustomCategory ? "Other" : category}
            disabled={disabled}
            onChange={(event) => setCategory(event.target.value)}
            className="form-field"
          >
            <option value="" disabled>
              Select a category
            </option>

            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {category === "Other" && (
            <input
              name="customCategory"
              required
              maxLength={60}
              disabled={disabled}
              defaultValue={isCustomCategory ? category : ""}
              className="form-field mt-3"
              placeholder="Enter your category"
            />
          )}
        </div>

        <div>
          <label htmlFor="location" className="form-label">
            Location
          </label>

          <input
            id="location"
            name="location"
            required
            maxLength={150}
            disabled={disabled}
            defaultValue={values.location || ""}
            className="form-field"
            placeholder="Area, city"
          />
        </div>
      </div>
    </>
  );
}
