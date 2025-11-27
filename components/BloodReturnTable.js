import React from "react";
import SkeletonLoader from "./atoms/SkeletonLoader";
import moment from "moment";

const BloodReturnTable = ({ data, isLoading, handleIssuedDateClick, facilityName, filters }) => {

    // console.log("ln 7 BloodReturnTable.js; loggin Blood Return data :", data); 
 const filteredData = data.filter((item) => {
        if (!filters.search) return true;
        const searchTerm = filters.search.toLowerCase();
        return (
            item.IssueNo?.toString().toLowerCase().includes(searchTerm) ||
            item.PatientName?.toLowerCase().includes(searchTerm) ||
            item.BloodGroup?.toLowerCase().includes(searchTerm) ||
            item.ComponentName?.toLowerCase().includes(searchTerm) ||
            item.DoctorName?.toLowerCase().includes(searchTerm)
        );
    });

    // Add status filtering
    const statusFilteredData = filteredData.filter((item) => {
        if (filters.status === "All") return true;
        
        // Debug: Log the OrderStatus values to understand the mapping
        console.log("Item OrderStatus:", item.OrderStatus, "Filter:", filters.status);
        
        // Map status values based on OrderStatus
        if (filters.status === "Issued") {
            return item.OrderStatus === 3; // Adjust this based on your data
        } else if (filters.status === "Partially Issued") {
            return item.OrderStatus === 6; // Adjust this based on your data
        }
        
        return true;
    });
    
    return (
        <div className="overflow-x-auto -m-4">
            {/* Table Header */}
            <div className="hidden text-[13px] md:grid grid-cols-8 gap-2 bg-[#C7EAE6] font-semibold text-gray-800 py-2 px-4">
                <div>Issue No</div>
                <div>Issued Date</div>
                <div>Issuing Facility</div>
                <div>Urgency</div>
                <div>Patient Name</div>
                <div>Age/Gender</div>
                <div>Blood Group</div>
                <div>Doctor</div>
            </div>

            <div className="max-h-[40vh] overflow-y-auto">
                {isLoading ? (
                    <SkeletonLoader rows={5} columns={6} />
                ) : statusFilteredData.length === 0 ? (
                    <div className="py-2 text-center text-sm text-gray-700">---- No Data Found ----</div>
                ) : (
                    statusFilteredData.map((item) => (
                        <div
                            key={item.id}
                            className="grid md:grid-cols-8 grid-cols-1 gap-2 items-center border-b py-2 px-4 text-[13px] font-semibold"
                        >
                            <div>{item.IssueNo}</div>
                            <div
                                className="text-blue-600 cursor-pointer"
                                onClick={() => handleIssuedDateClick(item.IssueNo, item)}
                            >
                                {moment(item.IssueDateTime).format("DD/MMM/YYYY")}
                            </div>
                            <div>{facilityName || item.PrivateFacilityName}</div>
                            <div>{item.Priority || "--"}</div>
                            <div>{item.PatientName || "--"}</div>
                            <div>{item.PatAge || "--"} / {item.PatGender || "--"}</div>
                            <div>{item.BloodGroup}</div>
                            <div>{item.DoctorName}</div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};


export default BloodReturnTable;
