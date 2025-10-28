import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string | boolean;
};

export default function Input({ label, error, className = "", ...rest }: InputProps) {
  return (
    <label className="block">
      {label ? <span className="block text-sm font-medium text-gray-700 mb-1">{label}</span> : null}
      <input
        className={`w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 ${error ? "border-red-400" : "border-gray-200"} ${className}`}
        {...rest}
      />
      {error ? <p className="mt-1 text-xs text-red-600">{typeof error === "string" ? error : "Campo inválido"}</p> : null}
    </label>
  );
}
