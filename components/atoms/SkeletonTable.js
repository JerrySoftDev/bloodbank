// components/atoms/SkeletonTable.js
"use client";

import React from "react";
import PropTypes from "prop-types";

const SkeletonTable = ({ loading, columns = 5, rows = 5 }) => {
    if (!loading) return null;

    return (
        <>
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <tr key={rowIndex} className="animate-pulse">
                    {Array.from({ length: columns }).map((_, colIndex) => (
                        <td key={colIndex} className="px-2 py-2 border">
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                        </td>
                    ))}
                </tr>
            ))}
        </>
    );
};

SkeletonTable.propTypes = {
    loading: PropTypes.bool.isRequired,
    columns: PropTypes.number,
    rows: PropTypes.number,
};

export default SkeletonTable;
