import React from "react";
import PropTypes from "prop-types";

const SearchBar = ({ value, onChange }) => {
    return (
        <div className="mb-0">
            <input
                type="text"
                placeholder="Search..."
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="border px-3 py-1 rounded w-full"
            />
        </div>
    );
};

SearchBar.propTypes = {
    value: PropTypes.string.isRequired,
    onChange: PropTypes.func.isRequired,
};

export default SearchBar;
