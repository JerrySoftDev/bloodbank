import React from "react";
import PropTypes from "prop-types";

const CheckboxWithLabel = ({ id, label, checked, onChange, disabled = false }) => {
    return (
        <div className="flex items-center space-x-2">
            <input
                type="checkbox"
                id={id}
                checked={checked}
                onChange={onChange}
                disabled={disabled}
                className="h-4 w-4 text-blue-500 border-gray-300 rounded focus:ring focus:ring-blue-200"
            />
            <label htmlFor={id} className={`text-sm ${disabled ? "text-gray-400" : "text-gray-800"}`}>
                {label}
            </label>
        </div>
    );
};

CheckboxWithLabel.propTypes = {
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    checked: PropTypes.bool.isRequired,
    onChange: PropTypes.func.isRequired,
    disabled: PropTypes.bool,
};

export default CheckboxWithLabel;
