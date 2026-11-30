
"use client";

import { FiCalendar } from "react-icons/fi";

function getToday() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().split("T")[0];
}

export default function EventFields({ disabled, values = {} }) {
  return (
    <div className="rounded-xl border border-[#e6ebe5] p-4">
      <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#153b29]">
        <FiCalendar className="text-[#176b45]" />
        Event Schedule
      </h3>

      <div className="space-y-4">
        <div>
          <label htmlFor="eventDate" className="form-label">
            Event date
          </label>

          <input
            id="eventDate"
            name="eventDate"
            type="date"
            required
            min={getToday()}
            defaultValue={values.eventDate || ""}
            disabled={disabled}
            className="form-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="startTime" className="form-label">
              Starting time
            </label>

            <input
              id="startTime"
              name="startTime"
              type="time"
              required
              defaultValue={values.startTime || ""}
              disabled={disabled}
              className="form-field"
            />
          </div>

          <div>
            <label htmlFor="endTime" className="form-label">
              Ending time
            </label>

            <input
              id="endTime"
              name="endTime"
              type="time"
              required
              defaultValue={values.endTime || ""}
              disabled={disabled}
              className="form-field"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
