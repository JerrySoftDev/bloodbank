import React from "react";
import PropTypes from "prop-types";

const Button = ({
    label,
    onClick,
    variant = "primary",
    size = "medium",
    isDisabled = false,
    className = "",
}) => {
    const baseStyle = "text-center font-medium transition rounded px-5";

    // Define size-based styles
    const sizes = {
        small: "py-1 px-2 text-sm",
        medium: "py-2 px-4 text-base",
        large: "py-3 px-6 text-lg",
    };

    // Define variant-based styles
    const variants = {
        primary: "bg-blue-500 text-white hover:bg-blue-600",
        secondary: "bg-gray-200 text-gray-700 hover:bg-gray-300",
        danger: "bg-red-500 text-white hover:bg-red-600",
        disabled: "bg-gray-300 text-gray-700 cursor-not-allowed",
        tablebtn: "bg-[#4DA59B] text-white hover:bg-[#13897c]",
    };

    // Determine the styles to apply
    const appliedVariant = isDisabled ? variants.disabled : variants[variant];
    const appliedSize = sizes[size];

    return (
        <button
            onClick={onClick}
            className={`${baseStyle} ${appliedVariant} ${appliedSize} ${className}`}
            disabled={isDisabled}
        >
            {/* onClick={(e) => {
                if (!isDisabled && onClick) {
                    onClick(e);
                }
            }} */}
            {label}
        </button>
    );
};

// Prop validation
Button.propTypes = {
    label: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired,
    variant: PropTypes.oneOf(["primary", "secondary", "danger", "tablebtn"]),
    size: PropTypes.oneOf(["small", "medium", "large"]), // New prop for size
    isDisabled: PropTypes.bool,
    className: PropTypes.string, // Allow custom styling
};

export default Button;
