"use client";

import React from "react";
import PropTypes from "prop-types";
import ReactSelect from "react-select";

const Select = ({ id, options, value, onChange, className, error, errorMessage, isDisabled = false }) => {
    // React Select requires an `options` prop in the form of { label, value } objects
    const handleChange = (selectedOption) => {
        if (onChange) {
            onChange(selectedOption.value); // Pass the selected option's value to the parent
        }
    };

    // const customStyles = {
    //     control: (provided) => ({
    //         ...provided,
    //         borderColor: error ? "red" : provided.borderColor, // Add red border on error
    //         "&:hover": { borderColor: error ? "red" : provided.borderColor },
    //     }),
    // };

    const customStyles = {
        control: (provided, state) => ({
            ...provided,
            borderColor: error ? "red" : "#9CA3AF", // Tailwind's gray-400
            boxShadow: "none",
            "&:hover": {
                borderColor: error ? "red" : "#9CA3AF",
            },
        }),
    };
    
    return (
        <div className={`w-full ${className}`}>
            <ReactSelect
                id={id}
                options={options} // Options should be in { value, label } format
                value={options.find((option) => option.value === value)} // Match value to options
                onChange={handleChange} // Trigger parent onChange handler
                styles={customStyles} // Apply custom styles for error handling
                classNamePrefix="text-[13px] react-select"
                isDisabled={isDisabled}
            />
            {error && (
                <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
            )}
        </div>
    );
};

Select.propTypes = {
    id: PropTypes.string.isRequired,
    options: PropTypes.arrayOf(
        PropTypes.shape({
            value: PropTypes.string.isRequired,
            label: PropTypes.string.isRequired,
        })
    ).isRequired,
    value: PropTypes.string,
    onChange: PropTypes.func.isRequired, // Ensure onChange is required
    className: PropTypes.string,
    error: PropTypes.bool, // Add error prop for validation
    errorMessage: PropTypes.string, // Add errorMessage prop
};

export default Select;
