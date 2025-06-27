import React from "react";
import PropTypes from "prop-types";

const Label = ({ htmlFor, children, className = "", ariaLabel = "" }) => {
    return (
        <label
            htmlFor={htmlFor || undefined} // Use undefined if not provided to avoid rendering an empty htmlFor attribute
            className={`whitespace-nowrap text-gray-900 overflow-hidden text-ellipsis block text-[13px] font-semibold mb-1 ${className}`}
            aria-label={ariaLabel || undefined} // Add aria-label only if provided
        >
            {children}
        </label>
    );
};

Label.propTypes = {
    htmlFor: PropTypes.string, // Optional, as labels might not always associate with inputs
    children: PropTypes.node.isRequired,
    className: PropTypes.string, // Custom styles
    ariaLabel: PropTypes.string, // Optional aria-label for accessibility
};

export default Label;
