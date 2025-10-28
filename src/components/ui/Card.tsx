import React from "react";

type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  title?: React.ReactNode;
  footer?: React.ReactNode;
};

export default function Card({ title, children, footer, className = "", ...rest }: CardProps) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-100 p-4 ${className}`} {...rest}>
      {title ? <div className="mb-3 text-lg font-semibold text-gray-800">{title}</div> : null}
      <div className="text-sm text-gray-700">{children}</div>
      {footer ? <div className="mt-4">{footer}</div> : null}
    </div>
  );
}
