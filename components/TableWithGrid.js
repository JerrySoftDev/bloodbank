import React, { useEffect, useState } from "react";
import Input from "./atoms/Input";
import Select from "./atoms/Select";

const TableWithGrid = ({
    rows,
    onUpdate,
    bloodGroupOptions,
    rhFactorOptions,
    validationErrors = {},
    rowErrors = {}
}) => {
    const handleChange = (id, field, value) => {
        const updated = rows.map((row) =>
            row.id === id ? { ...row, [field]: value } : row
        );
        onUpdate(updated);
    };

    const handleDelete = (id) => {
        const updated = rows.filter((row) => row.id !== id);
        onUpdate(updated);
    };

    return (
        <div className="-m-4">
            {/* Header - only on md and above */}
            <div className="hidden md:grid grid-cols-6 gap-2 bg-[#C7EAE6] font-semibold text-gray-800 py-2 px-4">
                <div>Component Name</div>
                <div>Blood Group</div>
                <div>Rh Factor</div>
                <div>Required Quantity</div>
                <div>Request Remarks</div>
                <div className="text-center">Delete</div>
            </div>

            {/* Rows */}
            <div className="overflow-y-auto h-[340px] space-y-2 p-2">
                {rows.length === 0 ? (
                    <div className="text-center text-gray-700 text-sm py-16">
                        --- Raise Your Bulk Request ---
                    </div>
                ) : (rows.map((row) => (
                    <div
                        key={row.id}
                        className="grid md:grid-cols-6 grid-cols-1 gap-3 border rounded-md py-1 px-3 bg-white shadow-sm items-center"
                    >
                        {/* Component Name */}
                        <div>
                            <p className="md:hidden font-semibold text-gray-700 mb-1">Component Name</p>
                            <p>{row.componentName}</p>
                        </div>

                        {/* Blood Group */}
                        <div>
                            <p className="md:hidden font-semibold text-gray-700 mb-1">Blood Group</p>
                            <Select
                                id={`bloodGroup-${row.id}`}
                                options={bloodGroupOptions}
                                value={row.bloodGroup}
                                onChange={(value) => handleChange(row.id, "bloodGroup", value)}
                                error={!!rowErrors[row.id]?.bloodGroup}
                                errorMessage={rowErrors[row.id]?.bloodGroup}
                            />
                        </div>

                        {/* Rh Factor */}
                        <div>
                            <p className="md:hidden font-semibold text-gray-700 mb-1">Rh Factor</p>
                            <Select
                                id={`rhFactor-${row.id}`}
                                options={rhFactorOptions}
                                value={row.rhFactor}
                                onChange={(value) => handleChange(row.id, "rhFactor", value)}
                                error={!!rowErrors[row.id]?.rhFactor}
                                errorMessage={rowErrors[row.id]?.rhFactor}
                            />
                        </div>

                        {/* Quantity */}
                        <div>
                            <p className="md:hidden font-semibold text-gray-700 mb-1">Required Quantity</p>
                            <Input
                                type="number"
                                step="1"
                                pattern="\d*"
                                value={row.quantity}
                                // onChange={(e) => handleChange(row.id, "quantity", e.target.value)}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    if (value === '' || /^\d+$/.test(value)) {
                                        handleChange(row.id, "quantity", value);
                                    }
                                }}
                                error={!!rowErrors[row.id]?.quantity}
                                errorMessage={rowErrors[row.id]?.quantity}
                            />
                        </div>

                        {/* Remarks */}
                        <div className="relative">
                            <p className="md:hidden font-semibold text-gray-700 mb-1">Request Remarks</p>
                            <Input
                                type="text"
                                value={row.remarks}
                                onChange={(e) => handleChange(row.id, "remarks", e.target.value)}
                                maxLength={200}
                            />
                            {/* <p className="text-[9px] text-gray-400 text-right absolute right-0 -bottom-1.5 bg-white">
                                {200 - row.remarks.length} characters left
                            </p> */}
                        </div>

                        {/* Delete */}
                        <div className="flex items-center justify-center">
                            <button
                                onClick={() => handleDelete(row.id)}
                                className="text-white font-semibold text-xs w-5 h-5 rounded bg-red-500 hover:bg-red-600"
                            >
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                    </div>
                )))}
            </div>
        </div>
    );
};

export default TableWithGrid;
