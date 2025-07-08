import React from "react";

export const Button = React.forwardRef((props, ref) => {
  const {
    className = "",
    variant = "default",
    ...rest
  } = props;

  const baseStyle =
    "inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";

  const variantStyle =
    variant === "outline"
      ? "border border-gray-300 text-black bg-white hover:bg-gray-100"
      : "bg-blue-600 text-white hover:bg-blue-700";

  return (
    <button
      ref={ref}
      className={`${baseStyle} ${variantStyle} ${className}`}
      {...rest}
    />
  );
});

Button.displayName = "Button";
