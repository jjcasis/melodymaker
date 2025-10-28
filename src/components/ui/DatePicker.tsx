import React from "react";

type DatePickerProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export default function DatePicker({ label, className = "", ...rest }: DatePickerProps) {
  return (
    <label className="block">
      {label ? <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span> : null}
      <input type="date" className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 border-gray-200 ${className}`} {...rest} />
    </label>
  );
}
