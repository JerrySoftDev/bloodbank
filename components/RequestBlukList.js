import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import moment, { duration } from "moment";
import { useRef } from "react";

const baseURL = process.env.NEXT_PUBLIC_API_BASE;

const BulkRequestList = ({ setRequestBlukList, fetchDropdownDataByType, onSelectionChange, clearSelectionTrigger, refreshTrigger }) => {
    const [requestList, setRequestList] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectAll, setSelectAll] = useState(false);
    const [requesterFacilityId, setRequesterFacilityId] =  useState(null);
    // const hasFetched = useRef(false);
    useEffect(() => {
    const userDetails = JSON.parse(localStorage.getItem("userDetails") || "{}");
    const facilityId = userDetails.Id;
    setRequesterFacilityId(facilityId);
   
    const fetchRequests = async () => {
        setLoading(true);
        try {
            console.log("rFId", facilityId); // Use the local variable, not state
            const res = await fetch(`${baseURL}/BloodBank/BulkBloodRequestList`, {
                method: "POST", // Changed to POST
                headers: { "Content-Type": "application/json" },
                 
                  body: JSON.stringify(facilityId)
                
            });
            const result = await res.json();
            if (result.success && result.value) {
                const parsed = JSON.parse(result.value);
                const formatted = parsed.map((item) => ({
                    id: item.RequestId,
                    facility: item.FacilityName || "N/A",
                    dateTime: item.CreatedDate,
                    requestType: "Bulk Request",
                    status: item.Status || "Pending",
                }));
                setRequestList(formatted);
            } else {
                toast.error(result.resultMessage || "Failed to fetch request list", { duration: 1000 });
            }
        } catch (err) {
            console.error(err);
            toast.error("Error fetching request list");
        } finally {
            setLoading(false);
        }
    };
    
    if (facilityId) { // Only fetch if facilityId exists
        console.log("Fetching bulk request list...");
        fetchRequests();
    }
}, [refreshTrigger]);



    useEffect(() => {
        if (onSelectionChange) {
            onSelectionChange(selectedIds);
        }
    }, [selectedIds, onSelectionChange]);




    const toggleSelectAll = () => {
        const newSelection = selectAll ? [] : requestList.map((r) => r.id);
        setSelectedIds(newSelection);
        setSelectAll(!selectAll);
    };

    const toggleRow = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
        );
    };

    const handleSubmit = async () => {
        if (selectedIds.length === 0) {
            toast.error("Please select at least one request.");
            return;
        }

        try {
            // Replace with actual payload structure if needed
            const payload = {
                requestIds: selectedIds,
            };

            const res = await fetch(`${baseURL}/BloodBank/RaiseBulkRequest`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await res.json();
            if (result.success) {
                toast.success("Selected requests processed successfully!");
            } else {
                toast.error(result.resultMessage || "Something went wrong.", { duration: 1000 });
            }
        } catch (err) {
            toast.error("Failed to submit request.");
        }
    };

    useEffect(() => {
        setSelectedIds([]);
        setSelectAll(false);
    }, [clearSelectionTrigger]);


    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-lg font-bold">Bulk Request List</h2>
                <button
                    onClick={() => setRequestBlukList(false)}
                    className="text-sm text-[#4DA59B] underline"
                >
                    ← Back to Bulk Request
                </button>
            </div>

            <div className="overflow-x-auto border  max-h-[400px] overflow-y-auto">
                <table className="min-w-full text-sm">
                    <thead className="bg-[#4DA59B] text-white sticky top-0 z-10">
                        <tr>
                            <th className="p-2 text-left">
                                <input
                                    type="checkbox"
                                    checked={selectAll}
                                    onChange={toggleSelectAll}
                                />
                            </th>
                            <th className="p-2 text-left">Sr. No.</th>
                            <th className="p-2 text-left">Request No.</th>
                            <th className="p-2 text-left">Requested To Facility</th>
                            <th className="p-2 text-left">Request Date Time</th>
                            <th className="p-2 text-left">Request Type</th>
                            <th className="p-2 text-left">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            Array.from({ length: 5 }).map((_, idx) => (
                                <tr key={idx} className="animate-pulse border-b">
                                    <td className="p-2"><div className="h-4 bg-gray-300 rounded w-4" /></td>
                                    <td className="p-2"><div className="h-4 bg-gray-300 rounded w-6" /></td>
                                    <td className="p-2"><div className="h-4 bg-gray-300 rounded w-20" /></td>
                                    <td className="p-2"><div className="h-4 bg-gray-300 rounded w-32" /></td>
                                    <td className="p-2"><div className="h-4 bg-gray-300 rounded w-28" /></td>
                                    <td className="p-2"><div className="h-4 bg-gray-300 rounded w-24" /></td>
                                    <td className="p-2"><div className="h-4 bg-gray-300 rounded w-20" /></td>
                                </tr>
                            ))
                        ) : (
                            requestList.map((req, idx) => (
                                <tr key={`${req.id}-${idx}`} className="border-b p-2">
                                    <td className="p-2 text-left">
                                        {/* <input
                                            type="checkbox"
                                            checked={selectedIds.includes(req.id)}
                                            onChange={() => toggleRow(req.id)}
                                        /> */}
                                        <input
                                            type="checkbox"
                                            disabled={req.status.toLowerCase() === "verified"}
                                            checked={selectedIds.includes(req.id)}
                                            onChange={() => toggleRow(req.id)}
                                            title={
                                            req.status.toLowerCase() === "verified"
                                                ? "Cannot select verified requests"
                                                : ""
                                            }
                                        />
                                    </td>
                                    <td className="p-2 text-left">{idx + 1}</td>
                                    <td className="p-2 text-left">{req.id}</td>
                                    <td className="p-2 text-left">{req.facility}</td>
                                    {/* <td className="p-2 text-left">{moment(req.dateTime).format("DD/MMM/YYYY hh:mm A")}</td> */}
                                    <td className="p-2 text-left">
                                        {req.dateTime}
                                    </td>
                                    <td className="p-2 text-left">{req.requestType}</td>
                                    <td className="p-2 text-left">{req.status}</td>
                                </tr>
                            ))
                        )}

                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BulkRequestList;
