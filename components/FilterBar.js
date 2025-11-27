import React from "react";
import Label from "./atoms/Label";
import Input from "./atoms/Input";
import Select from "./atoms/Select";

const FilterBar = ({ filters, onFilterChange }) => {
    const statusOptions = [
    { value: "All", label: "All" },
    { value: "Issued", label: "Issued" },
    { value: "Partially Issued", label: "Partially Issued" }
];

    const urgencyOptions = [
        { value: "All", label: "All" },
        { value: "Urgent", label: "Urgent" },
        { value: "Desperate", label: "Desperate" },
        { value: "Non-Urgent", label: "Non-Urgent" },
    ];


    return (
        <div className="grid md:grid-cols-4 grid-cols-1 gap-4">
            <div>
                <Label>From Date</Label>
                <Input
                    type="date"
                    value={filters.fromDate}
                    onChange={(formattedDate) => onFilterChange("fromDate", formattedDate)}
                />
            </div>
            <div>
                <Label>To Date</Label>
                <Input
                    type="date"
                    value={filters.toDate}
                    onChange={(formattedDate) => onFilterChange("toDate", formattedDate)}
                />
            </div>
            <div>
                <Label>Search</Label>
                <Input
                    type="text"
                    placeholder="Search..."
                    value={filters.search}
                    onChange={(e) => {
                        return onFilterChange("search", e.target.value)
                    }
                    }
                />
            </div>
            <div>
                <Label>Status</Label>
                <Select
                    id="status"
                    value={urgencyOptions.find((option) => option.value === filters.status)}
                    options={urgencyOptions}
                    onChange={(selectedOption) => onFilterChange("status", selectedOption)}
                />

            </div>
        </div>
    );
};


export default FilterBar;
