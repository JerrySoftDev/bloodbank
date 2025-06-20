import React from "react";

const SkeletonLoader = ({ rows = 5, columns = 6 }) => {
    return (
        <div className="animate-pulse">
            {Array.from({ length: rows }).map((_, rowIndex) => (
                <div
                    key={rowIndex}
                    className="grid grid-cols-6 gap-2 items-center border-b py-2 px-4"
                >
                    {Array.from({ length: columns }).map((_, colIndex) => (
                        <div key={colIndex} className="bg-gray-100 h-8 rounded w-full"></div>
                    ))}
                </div>
            ))}
        </div>
    );
};

export default SkeletonLoader;
