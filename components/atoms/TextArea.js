import React from "react";
import PropTypes from "prop-types";

const TextArea = ({
    id,
    placeholder = "",
    value,
    onChange,
    rows = 4,
    disabled = false,
    className = "",
    error = false,
    errorMessage = "",
    isDisabled = false,
    ...rest
}) => {
    const inputClass = error
        ? "border border-red-500"
        : "border border-gray-300";

    return (
        <div className="w-full">
            <textarea
                id={id}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                rows={rows}
                disabled={isDisabled}
                className={`text-[13px] px-4 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputClass} ${disabled ? "cursor-not-allowed bg-gray-200 text-gray-700" : ""
                    } ${className}`}
                {...rest}
            />
            {error && (
                <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
            )}
        </div>
    );
};

TextArea.propTypes = {
    id: PropTypes.string.isRequired,
    placeholder: PropTypes.string,
    value: PropTypes.string,
    onChange: PropTypes.func,
    rows: PropTypes.number,
    disabled: PropTypes.bool,
    className: PropTypes.string,
    error: PropTypes.bool,
    errorMessage: PropTypes.string,
};

export default TextArea;
