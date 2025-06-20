import React, { useState } from "react";
import PropTypes from "prop-types";

const Tabs = ({ tabs, onSelect, activeTab }) => {
    return (
        <div className="flex space-x-2 border-b overflow-y-auto whitespace-nowrap">
            {tabs.map((tab, index) => (
                <button
                    key={index}
                    onClick={() => onSelect(tab)}
                    className={`py-2 px-4 rounded-t-md text-sm font-medium ${activeTab === tab ? "border-b-2 border-[#4DA59B] text-white bg-[#4DA59B]" : "text-gray-600 bg-gray-200"
                        }`}
                >
                    {tab}
                </button>
            ))}
        </div>
    );
};

Tabs.propTypes = {
    tabs: PropTypes.arrayOf(PropTypes.string).isRequired,
    onSelect: PropTypes.func.isRequired,
    activeTab: PropTypes.string.isRequired,
};

export default Tabs;
