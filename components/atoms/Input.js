"use client";

import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import moment from "moment";

const Input = ({
    id,
    placeholder = "",
    value,
    onChange,
    readOnly = false,
    isDisabled = false,
    type = "text",
    className = "",
    maxLength,
    minLength,
    error, // Add error prop
    errorMessage, // Add error message prop
    max,
    minDate = false,
    ...props
}) => {
    const [selectedDate, setSelectedDate] = useState(
    value ? moment(value, ["DD/MMM/YYYY", "YYYY-MM-DD"], true).toDate() : null
);

    useEffect(() => {
    if (type === "date" && value) {
        // Try parsing with multiple formats
        const parsedDate = moment(value, ["DD/MMM/YYYY", "YYYY-MM-DD"], true);
        if (parsedDate.isValid()) {
            setSelectedDate(parsedDate.toDate());
        }
    }
}, [value, type]);

    // const handleDateChange = (date) => {
    //     setSelectedDate(date);
    //     const formattedDate = moment(date).format("DD/MMM/YYYY");
    //     if (onChange) {
    //         onChange(formattedDate);
    //     }
    // };
    const handleDateChange = (date) => {
        setSelectedDate(date);
        const formattedDate = date ? moment(date).format("DD/MMM/YYYY") : "";
        if (onChange) {
            onChange({ target: { value: formattedDate } }); // Mimic the event structure React expects
        }
    };


    const inputClass = error
        ? "border border-red-500"
        : "border border-gray-400"; // Apply red border if there's an error

    if (type === "date") {
        return (
            <div className="w-full">
                <DatePicker
                    id={id}
                    selected={selectedDate}
                    onChange={handleDateChange}
                    dateFormat="dd/MMM/yyyy"
                    placeholderText={placeholder || "DD/MMM/YYYY"}
                    // className={`px-4 py-2 text-[13px] rounded w-full ${inputClass} ${className}`}
                    className={`px-4 py-2 text-[13px] rounded w-full ${inputClass} ${isDisabled ? "bg-gray-200 cursor-not-allowed" : ""
                        } ${className}`}
                    disabled={isDisabled}
                    readOnly={readOnly}
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                    maxDate={max ? moment(max).toDate() : null} // Set the max date
                    minDate={minDate === true ? new Date() : minDate === false ? null : moment(minDate).toDate()
                    }

                />
                {error && (
                    <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
                )}
            </div>
        );
    }

    return (
        <div className="w-full">
            <input
                id={id}
                type={type}
                placeholder={placeholder}
                value={value || ""}
                // onChange={!isDisabled && onChange ? onChange : undefined}
                onChange={!isDisabled && onChange ? (e) => {
                    const newValue = e.target.value;
                    if (type === "number" && newValue < 0) {
                        return;
                    }
                    onChange(e);
                } : undefined}
                onKeyDown={props.onKeyDown}
                disabled={isDisabled}
                className={`px-4 py-2 text-[13px] rounded w-full ${inputClass} ${isDisabled ? "bg-gray-200 cursor-not-allowed" : ""
                    } ${className}`}
                maxLength={maxLength}
                minLength={minLength}
                min={type === "number" ? 0 : undefined}
                {...props}
            />
            {error && (
                <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
            )}
        </div>
    );
};

Input.propTypes = {
    id: PropTypes.string.isRequired,
    type: PropTypes.oneOf(["text", "date", "email", "tel", "number"]),
    placeholder: PropTypes.string,
    value: PropTypes.string,
    onChange: PropTypes.func,
    readOnly: PropTypes.bool,
    className: PropTypes.string,
    maxLength: PropTypes.number,
    minLength: PropTypes.number,
    error: PropTypes.bool, // Error indicator
    errorMessage: PropTypes.string, // Error message to display
};

export default Input;
