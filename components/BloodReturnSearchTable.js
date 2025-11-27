import React, { useEffect, useState } from "react";
import SearchBar from "./SearchBar";
import CheckboxWithLabel from "./atoms/CheckboxWithLabel";
import Input from "./atoms/Input";
import Label from "./atoms/Label";
import Button from "./atoms/Button";
import toast from "react-hot-toast";
const baseURL = process.env.NEXT_PUBLIC_API_BASE;
// 🔁 Component ID to Name Mapping
const componentNameMap = {
    1: "Fresh Frozen Plasma",
    2: "Platelet Concentrate",
    3: "Packed Red Cells",
    // Extend this as needed
};

// 🟢 Status mapping logic
const getStatus = (code) => {
    switch (code) {
        case 1:
            return "within-tat"; // Acceptable (White)
        case 2:
            return "expired"; // Pink
        case 3:
            return "non-eligible"; // Yellow
        default:
            return "";
    }
};


const BloodReturnSearchTable = ({ isLoading, componentDetails = [], components, headerInfo, LocationID, PrivateFacilityId }) => {
    const [search, setSearch] = useState("");
    const [data, setData] = useState([]);

    // this code is for when have component master data

    // useEffect(() => {
    //     if (componentDetails.length && components.length) {
    //         const mappedData = componentDetails.map((item, index) => {
    //             const componentMatch = components.find(c => c.value === item.ComponentId); // match by ID
    //             return {
    //                 id: index + 1,
    //                 unitId: item.Unit,
    //                 componentName: componentMatch?.label || `Component ${item.ComponentId}`, // use master name
    //                 status: getStatus(item.ReturnTATColourChange),
    //                 remarks: "",
    //                 markReturn: false,
    //             };
    //         });

    //         setData(mappedData);
    //     }
    // }, [componentDetails, components]);


    useEffect(() => {
    if (componentDetails.length) {
        const mappedData = componentDetails.map((item, index) => {
            // CORRECTED LOGIC:
            // Item is considered returned if it has been marked for return (has ReturnRemarks)
            // OR if it has been processed (has ReturnHandOverToName)
            const isAlreadyReturned = !!(item.ReturnHandOverToName || item.ReturnRemarks);

            return {
                id: index + 1,
                unitId: item.Unit,
                componentName: componentNameMap[item.ComponentId] || `Component ${item.ComponentId}`,
                status: getStatus(item.ReturnTATColourChange),
                remarks: item.ReturnRemarks || "", // Use ReturnRemarks from the API
                markReturn: isAlreadyReturned,
                isAlreadyReturned: isAlreadyReturned,
                fullItem: item
            };
        });
        setData(mappedData);
    }
}, [componentDetails]);


    const handleCheckboxChange = (id) => {
        setData((prevData) =>
            prevData.map((row) =>
                row.id === id ? { ...row, markReturn: !row.markReturn } : row
            )
        );
    };

    const handleRemarksChange = (id, value) => {
        setData((prevData) =>
            prevData.map((row) =>
                row.id === id ? { ...row, remarks: value } : row
            )
        );
    };

    const filteredData = data.filter(
        (row) =>
            row.unitId.toLowerCase().includes(search.toLowerCase()) ||
            row.componentName.toLowerCase().includes(search.toLowerCase())
    );
    console.log("Loggin Remarks:", filteredData);
    if (isLoading) {
        return (
            <div className="animate-pulse mt-8 py-4 space-y-4">
                <div className="h-8 bg-gray-300 rounded w-1/3"></div>
                <div className="border rounded overflow-hidden">
                    <div className="grid grid-cols-5 gap-2 p-4">
                        {[...Array(3)].map((_, index) => (
                            <React.Fragment key={index}>
                                <div className="h-5 bg-gray-300 rounded col-span-1"></div>
                                <div className="h-5 bg-gray-300 rounded col-span-1"></div>
                                <div className="h-5 bg-gray-300 rounded col-span-1"></div>
                                <div className="h-5 bg-gray-300 rounded col-span-1"></div>
                                <div className="h-5 bg-gray-300 rounded col-span-1"></div>
                            </React.Fragment>
                        ))}
                    </div>
                </div>
                <div className="h-10 bg-gray-300 rounded w-20"></div>
            </div>
        );
    }

    const handleSaveReturnRequest = async () => {

        // Only include items that are marked for return AND haven't been returned yet
        const selectedRows = data.filter((row) => row.markReturn && !row.isAlreadyReturned);
        if (!selectedRows.length) {
            toast.error("Please select at least one item to return.");
            return;
        }

        const [iAcode, regNO] = (headerInfo?.UHID || "").split(".");

        const detailModels = selectedRows.map((row) => {
            const originalItem = row.fullItem;

            return {
                ordOrderId: headerInfo.OrderId,
                componentId: originalItem.ComponentId,
                unitId: originalItem.Unit,
                qty: originalItem.IssQty || 1,
                isMarkReturn: row.markReturn ? 1 : 0,
                accepttestedStock: false,
                rejectReturnStock: false,
                operatorId: headerInfo.OperatorId || 0,
                locationId: LocationID || 7,
                remarks: row.remarks || originalItem.Remarks || "",
                returnTATColourChange: originalItem.ReturnTATColourChange,
                datetime: originalItem.DateTime // optional if needed
            };
        });

        // Debug logging
        console.log("PrivateFacilityId prop:", PrivateFacilityId);
        console.log("HeaderInfo:", headerInfo);
        
        const requestPayload = {
            ipid: headerInfo.IPNo || 0,
            operatorId: headerInfo.OperatorId || 0,
            hspLocationId: headerInfo.LocationId || 0,
            issueId: headerInfo.IssueNo || 0,
            orderId: headerInfo.OrderId || 0,
            iAcode: iAcode || "",
            regNO: parseInt(regNO) || 0,
            pvtfacility: headerInfo.PrivateFacilityId || 0,
            transfusionOrderReturnDetailModels: detailModels
        };
        
        console.log("Final payload pvtfacility:", requestPayload.pvtfacility);
console.log("Header Info:", headerInfo);
console.log("Selected Rows:", selectedRows);
console.log("Detail Models:", detailModels);

        try {
            const response = await fetch(`${baseURL}/BloodBank/ReturnBloodIssue`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestPayload)
            });

            const result = await response.json();
            if (result.success) {
                toast.success("Return request submitted successfully!");
            } else {
                toast.error(result.resultMessage || "Failed to submit request.");
            }
        } catch (err) {
            console.error("Save request error:", err);
            toast.error("Error saving return request.");
        }
    };




    return (
        <div>
            {/* 🔍 Search Bar */}
            <div className="mt-8 flex bg-[#b2e0db] py-1 px-2 items-center gap-3 rounded-t-md">
                <Label className="text-gray-800 text-sm">Search</Label>
                <SearchBar value={search} onChange={setSearch} className="w-auto" />
            </div>

            {/* 📄 Table */}
            <div className="border rounded overflow-x-auto">
                <table className="w-full table-auto">
                    <thead className="bg-[#C7EAE6] text-gray-800 text-left text-[13px] whitespace-nowrap">
                        <tr>
                            <th className="px-2 py-3">S.No</th>
                            <th className="px-2 py-3">Issued Unit ID</th>
                            <th className="px-2 py-3">Component Name</th>
                            <th className="px-2 py-3">Mark Return</th>
                            <th className="px-2 py-3">Return Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredData.map((row, index) => (
                            <tr
                                key={row.id}
                                className={`text-[13px] font-semibold ${row.status === "non-eligible"
                                    ? "bg-[#FFE99C]"
                                    : row.status === "expired"
                                        ? "bg-[#FEDDFF] text-gray-900"
                                        : ""
                                    }`}
                            >
                                <td className="px-2 py-1">{index + 1}</td>
                                <td className="px-2 py-1">{row.unitId}</td>
                                <td className="px-2 py-1">{row.componentName}</td>
                                <td className="px-2 py-1">
                                  <CheckboxWithLabel
                                     id={`mark-${row.id}`}
                                     checked={row.markReturn}
                                     onChange={() => handleCheckboxChange(row.id)}
                                     disabled={row.isAlreadyReturned} // Disable checkbox if item is already returned
                                    />
                                </td>
                                <td className="px-4 py-1">
                                    <Input
                                        value={row.remarks}
                                        onChange={(e) => handleRemarksChange(row.id, e.target.value)}
                                        placeholder="Enter remarks"
                                        isDisabled={row.markReturn}
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 🖌️ Legend */}
            <div className="flex md:flex-row flex-col items-start md:items-center gap-1 md:gap-4 mt-4 text-[13px]">
                <div className="flex gap-1 items-start leading-3">
                    <div className="w-10 h-4 border bg-white"></div>
                    <span>Within Acceptable TAT</span>
                </div>
                <div className="flex gap-1 items-start leading-3">
                    <div className="w-10 h-4 border bg-[#FEDDFF]"></div>
                    <span>Return TAT expired</span>
                </div>
                <div className="flex gap-1 items-start leading-3">
                    <div className="w-10 h-4 border bg-[#FFE99C]"></div>
                    <span>Component non-eligible for return</span>
                </div>
            </div>

            <button
                onClick={handleSaveReturnRequest}
                className="mt-5 bg-[#4DA59B] hover:bg-[#13897c] text-white text-[14px] px-6 py-2 rounded "
            >
                Save
            </button>

        </div>
    );
};

export default BloodReturnSearchTable;
