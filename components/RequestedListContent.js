// components/RequestedListContent.js
"use client";

import React from "react";
import moment from "moment";
import Label from "./atoms/Label";
import Input from "./atoms/Input";
import SkeletonTable from "./atoms/SkeletonTable"; // assuming you created it

const RequestedListContent = ({
    fromDate,
    toDate,
    onFromDateChange,
    onToDateChange,
    loadingRequests,
    filteredRequests,
    onRequestRowClick,
    Degree
}) => {
    console.log("filtered Objects", filteredRequests[1])
    return (
        <div className="space-y-4 text-sm">
            <div className="flex gap-4 mb-2">
                <div className="w-full">
                    <Label>From Date:</Label>
                    <Input
                        id="fromDate"
                        type="date"
                        value={fromDate}
                        onChange={(e) => onFromDateChange(e.target.value)}
                        max={moment().format("DD/MMM/YYYY")}
                    />
                </div>
                <div className="w-full">
                    <Label>To Date:</Label>
                    <Input
                        id="toDate"
                        type="date"
                        value={toDate}
                        onChange={(e) => onToDateChange(e.target.value)}
                        max={moment().format("DD/MMM/YYYY")}
                    />
                </div>
            </div>

            {/* Request Table */}
            <div className="overflow-auto max-h-[60vh] rounded">
                <table className="w-full text-sm border-collapse">
                    <thead className="bg-[#4DA59B] text-white sticky top-0 z-1">
                        <tr>
                            {[
                                "Sr. No.",
                                "Request No.",
                                "Private Health Facility",
                                "Request Date Time",
                                "Request Type",
                                "Patient Name",
                                "Degree of Urgency",
                                "Status",
                            ].map((label, idx) => (
                                <th
                                    key={idx}
                                    className="font-semibold border-r px-2 py-2 text-left whitespace-nowrap"
                                >
                                    {label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {/* Loader */}
                        <SkeletonTable loading={loadingRequests} columns={8} rows={6} />

                        {/* Data */}
                        {!loadingRequests && filteredRequests.length > 0 &&
                            filteredRequests.map((req, index) => (
                                <tr
                                    key={req.RequestNo}
                                    className="cursor-pointer hover:bg-gray-100"
                                    onClick={() => onRequestRowClick(req)}
                                >
                                    <td className="border px-2 py-2 text-[12px]">{index + 1}</td>
                                    <td className="border px-2 py-2 text-[12px]">{req.StationSlno}</td>
                                    <td className="border px-2 py-2 text-[12px]">{req.PrivateFacilityName || "--"}</td>
                                    <td className="border px-2 py-2 text-[12px]">
                                        {moment(req.OrderCreatedOn).format("DD/MMM/YYYY hh:mm A")}
                                    </td>
                                    <td className="border px-2 py-2 text-[12px]">Patient Blood Request</td>
                                    <td className="border px-2 py-2 text-[12px]">{req.RequestPatientName || "--"}</td>
                                    <td className="border px-2 py-2 text-[12px]">
                                        {Degree.find((item) => item.value === String(req.Priority))?.label || "--"}
                                    </td>
                                  <td className="border px-2 py-2 text-[12px]">
    {req.OrderStatus === 1 ? "Pending" :
     req.OrderStatus === 2 ? "Partial Issued" :
     req.OrderStatus === 3 ? "Issued" :
     req.OrderStatus === 4 ? "Cancelled" :
     req.OrderStatus === 5 ? "Return" :
     req.OrderStatus === 6 ? "Partial Return" :
     req.OrderStatus}
</td>
                                </tr>
                            ))
                        }

                        {/* No Data */}
                        {!loadingRequests && filteredRequests.length === 0 && (
                            <tr>
                                <td colSpan="8" className="text-center py-4 text-gray-700">
                                    No requests found for the selected date range.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RequestedListContent;
