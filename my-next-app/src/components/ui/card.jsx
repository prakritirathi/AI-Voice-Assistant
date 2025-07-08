import React from "react";

export function Card({ children, className = "" }) {
  return (
    <div className={`rounded-xl bg-white p-6 shadow-md dark:bg-gray-800 ${className}`}>
      {children}
    </div>
  );
}

export function CardContent({ children, className = "" }) {
  return (
    <div className={`mt-4 text-sm text-gray-700 dark:text-gray-300 ${className}`}>
      {children}
    </div>
  );
}
