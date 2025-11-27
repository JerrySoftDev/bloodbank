import React, { useEffect, useState } from "react";
import Label from "./atoms/Label";
import Select from "./atoms/Select";
import Input from "./atoms/Input";
import BoxWithHeading from "./atoms/BoxWithHeading";
import TableWithGrid from "./TableWithGrid";
import toast from "react-hot-toast";
import moment from "moment";
import BulkRequestList from "./requestBlukList";
import { useRouter } from "next/router";


const baseURL = process.env.NEXT_PUBLIC_API_BASE;

const BulkRequest = ({ fetchDropdownDataByType, isLoading, setLoaderSubmit, setRequestBlukList, requestBlukList, dropdownData, handleReload }) => {
    const [componentList, setComponentList] = useState([]);
    const [selectedComponents, setSelectedComponents] = useState([]);
    const [bloodGroupOptions, setBloodGroupOptions] = useState([]);
    const [rhFactorOptions, setRhFactorOptions] = useState([]);
    const [rowErrors, setRowErrors] = useState({});
    const [selectedFacility, setSelectedFacility] = useState(null);

    const [fromDate, setFromDate] = useState(moment().format("YYYY-MM-DD"));
    // const [toDate, setToDate] = useState(moment().format("YYYY-MM-DD"));
    const [toDate, setToDate] = useState(moment().format("DD/MMM/YYYY"));
    const [requestFacility, setRequestFacility] = useState([]);
    const [selectedRequestIds, setSelectedRequestIds] = useState([]);
    const [clearSelectionTrigger, setClearSelectionTrigger] = useState(false);
    const [refreshListTrigger, setRefreshListTrigger] = useState(false);

    

    const handleSelectionChange = (ids) => {
        setSelectedRequestIds(ids);
    };
    const handleToDateChange = (e) => {
        setToDate(e.target.value);
    };
    useEffect(() => {
        if (!dropdownData) return;

        setComponentList(dropdownData.components || []);
        setBloodGroupOptions(dropdownData.bloodGroups || []);
        setRhFactorOptions(dropdownData.rhFactors || []);
        setRequestFacility(dropdownData.facilities || []);
        console.log("dropdown data", (JSON.parse(localStorage.getItem("userDetails") || "{}")).Id);
    }, [dropdownData]);



    //     if (!dropdownData) return;

    //     setComponentList(
    //         dropdownData.components?.map((c) => ({
    //             id: c.Id ?? c.Value,
    //             name: c.ComponentName ?? c.Label,
    //         })) || []
    //     );

    //     setBloodGroupOptions(
    //         dropdownData.bloodGroups?.map((b) => ({
    //             value: b.Id ?? b.Value,
    //             label: b.Name ?? b.Label,
    //         })) || []
    //     );

    //     setRhFactorOptions(
    //         dropdownData.rhFactors?.map((r) => ({
    //             value: r.Id ?? r.Value,
    //             label: r.Name ?? r.Label,
    //         })) || []
    //     );

    //     setRequestFacility(
    //         dropdownData.facilities?.map((r) => ({
    //             value: r.Id ?? r.Value,
    //             label: r.Name ?? r.Label,
    //         })) || []
    //     );
    // }, [dropdownData]);



    // useEffect(() => {
    //     const fetchAll = async () => {
    //         const components = await fetchDropdownDataByType("GetComponent");
    //         const bloodGroups = await fetchDropdownDataByType("GetBloodGroup");
    //         const rhFactors = await fetchDropdownDataByType("GetRhFactor");
    //         const rqFacility = await fetchDropdownDataByType("GetFacility");
    //         setComponentList(
    //             components.map((c) => ({
    //                 id: c.Id ?? c.Value,
    //                 name: c.ComponentName ?? c.Label,
    //             }))
    //         );
    //         setBloodGroupOptions(
    //             bloodGroups.map((b) => ({
    //                 value: b.Id ?? b.Value,
    //                 label: b.Name ?? b.Label,
    //             }))
    //         );
    //         setRhFactorOptions(
    //             rhFactors.map((r) => ({
    //                 value: r.Id ?? r.Value,
    //                 label: r.Name ?? r.Label,
    //             }))
    //         );
    //         setRequestFacility(
    //             rqFacility.map((r) => ({
    //                 value: r.Id ?? r.Value,
    //                 label: r.Name ?? r.Label,
    //             }))
    //         );
    //         setDataFetched(true);
    //     };

    //     fetchAll();
    // }, [dataFetched]);

    

    const handleComponentClick = (component) => {
        const alreadyExists = selectedComponents.find(
            (item) => item.componentId === component.value
        );
        if (alreadyExists) return;

        setSelectedComponents((prev) => [
            ...prev,
            {
                id: Date.now(),
                componentId: component.value,
                componentName: component.label,
                bloodGroup: "",
                rhFactor: "",
                quantity: "",
                remarks: "",
            },
        ]);
    };


    const handleRowUpdate = (updatedRows) => {
        setSelectedComponents(updatedRows);
    };


    const handleBulkSubmit = async () => {
        const errors = validateRows(selectedComponents);
        setRowErrors(errors)

        if (!selectedFacility) {
            toast.error("Please select a facility.");
            return;
        }
        if (!fromDate || !toDate) {
            toast.error("Please select a valid date range.");
            return;
        }

        if (Object.keys(errors).length > 0) {
            toast.error("Please fill all required fields correctly.");
            return;
        }

        const userDetails = JSON.parse(localStorage.getItem("userDetails") || "{}");


        const selectedFacilityObj = requestFacility.find(
            (f) => f.value === selectedFacility
        );

        if (!selectedFacilityObj) {
            toast.error("Invalid facility selected.");
            return;
        }

        const payload = {
    //         const userDetails = JSON.parse(localStorage.getItem("userDetails") || "{}");
    // const facilityId = userDetails.Id;
            facilityName: selectedFacilityObj?.label || "Default Facility",
            requestDateFrom: moment(fromDate).format("YYYY-MM-DD"),
            requestDateTo: moment(toDate).format("YYYY-MM-DD"),
            isVerify: false,
            createdBy: userDetails.Id || 0, // replace with actual logged-in user ID
            // location: userDetails.LocationID || 0,
             location: selectedFacilityObj?.value|| 0,
            // facilityId: selectedFacilityObj?.value || 0,
            facilityId: userDetails.Id || 0,
            requestId: 0,
            bloodRequests: selectedComponents.map((row) => ({
                bloodComponentId: parseInt(row.componentId),
                bloodComponentName: row.componentName,
                bloodGroupId: parseInt(row.bloodGroup),
                rhFactorId: parseInt(row.rhFactor),
                requiredQuantity: parseInt(row.quantity),
                requestRemarks: row.remarks || ""
            }))
        };


        try {
            setLoaderSubmit(true)
            const response = await fetch(`${baseURL}/BloodBank/RaiseBulkRequest`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            if (response.ok && result?.success) {
                toast.success("Bulk request submitted successfully!");
                setSelectedComponents([]);
            } else {
                toast.error(result?.resultMessage || "Submission failed.");
            }
        } catch (error) {
            toast.error("Error submitting bulk request.");
        } finally {
            setLoaderSubmit(false)
        }
    };


    const validateRows = (rows) => {
        const errors = {};
        rows.forEach((row) => {
            const rowErrors = {};
            if (!row.bloodGroup) rowErrors.bloodGroup = "Blood group is required";
            if (!row.rhFactor) rowErrors.rhFactor = "Rh factor is required";
            if (!row.quantity || parseInt(row.quantity) <= 0) rowErrors.quantity = "Enter valid quantity";

            if (Object.keys(rowErrors).length > 0) {
                errors[row.id] = rowErrors;
            }
        });
        return errors;
    };

    const handleBulkAction = async (type) => {
     const userDetails = JSON.parse(localStorage.getItem("userDetails") || "{}");
         if (selectedRequestIds.length === 0) {
            toast.error("Please select at least one request.");
            return;
        }

        const payload = {
            isVerify: type === "verify",
            deleted: type === "delete",
            createdBy: userDetails.Id || 0,
            requestIds: selectedRequestIds.join(","), // comma separated string
        };

        try {
            const response = await fetch(`${baseURL}/BloodBank/UpdateBloodRequest`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            if (result.success) {
                toast.success(`${type === "verify" ? "Verified" : "Deleted"} successfully!`);
                setClearSelectionTrigger(prev => !prev);
                setRefreshListTrigger(prev => !prev);
            } else {
                toast.error(result?.resultMessage || "Something went wrong.");
            }
        } catch (err) {
            toast.error("API request failed.");
            console.error("Bulk action error:", err);
        }
    };
    const resetFormSection = () => {
        setSelectedFacility(null);
        setFromDate(moment().format("YYYY-MM-DD"));
        setToDate(moment().format("DD/MMM/YYYY"));
        setSelectedComponents([]);
        setRowErrors({});
    };

    return (
        <>

            <div className="grid grid-cols-1 gap-2 relative">
                <div className="flex gap-3 mb-4 z-2 -top-11 right-0 md:absolute md:right-0">
                    <button onClick={() => setRequestBlukList(true)} className="bg-gray-200 relative text-[13px] h-6 rounded-sm p-0 px-3">Raised Request</button>
                    <button
                        type="button"
                        onClick={handleBulkSubmit}
                        disabled={selectedComponents.length === 0}
                        className={`text-xl leading-[0] text-[#4DA59B] ${selectedComponents.length === 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title="Save"
                    >
                        <i className="fa-solid fa-file-fragment"></i>
                    </button>

                    <button
                        onClick={() => handleBulkAction("verify")}
                        disabled={!requestBlukList}
                        className={`${!requestBlukList ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title="Checkin"
                    >
                        <i className="fa-regular fa-circle-check text-xl text-[#4DA59B]"></i>
                    </button>

                    <button
                        onClick={() => handleBulkAction("delete")}
                        disabled={!requestBlukList}
                        className={`${!requestBlukList ? 'opacity-50 cursor-not-allowed' : ''}`}
                        title="Delete"
                    >
                        <i className="fa-solid fa-trash-can text-xl text-[#4DA59B]"></i>
                    </button>
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            resetFormSection(); // 🔁 refresh only component data
                        }}
                        title="Refresh Data"

                    >
                        <i className="fa-solid fa-rotate text-xl text-[#4DA59B]"></i>
                    </button>
                </div>
                {requestBlukList ? (
                    <BulkRequestList
                        setRequestBlukList={setRequestBlukList}
                        fetchDropdownDataByType={fetchDropdownDataByType}
                        onSelectionChange={handleSelectionChange}
                        clearSelectionTrigger={clearSelectionTrigger}
                        refreshTrigger={refreshListTrigger}
                    />
                ) : (<>
                    <div>
                        <div className="flex gap-3">
                            <div className="w-full mb-3">
                                <Label>Request to Facility*</Label>
                                <Select
                                    id="facilitySelect"
                                    options={requestFacility}
                                    value={selectedFacility}
                                    onChange={(val) => {
                                        setSelectedFacility(val)
                                    }}
                                />


                            </div>
                            <div className="w-full">
                                <Label>From*</Label>
                                <Input
                                    type="date"
                                    value={moment(fromDate).format("DD/MMM/YYYY")}
                                    onChange={(e) => setFromDate(e.target.value)}
                                />
                            </div>
                            <div className="w-full">
                                <Label>To*</Label>
                                <Input
                                    id="toDate"
                                    type="date"
                                    value={toDate}
                                    onChange={handleToDateChange}
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-1 w-full">
                            <BoxWithHeading className="p-0 col-span-1 md:col-span-1">
                                <div className="bg-[#C7EAE6] font-semibold text-[13px] p-2 pl-4 -m-4 rounded-t-md text-gray-800">Blood Component</div>
                                <ul className="max-h-80 overflow-y-auto w-full text-[13px] font-semibold mt-6 cursor-pointer">
                                    {isLoading ? (
                                        Array.from({ length: 8 }).map((_, index) => (
                                            <li key={index} className="border-b py-2 px-2 animate-pulse">
                                                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                                            </li>
                                        ))
                                    ) : componentList.length > 0 ? (
                                        componentList.map((item) => (
                                            <li
                                                key={item.value}
                                                onClick={() => handleComponentClick(item)}
                                                className="border-b py-2 hover:bg-gray-100 px-2"
                                            >
                                                {item.label}
                                            </li>
                                        ))
                                    ) : (
                                        <li className="text-gray-700 px-2 py-2">No components found.</li>
                                    )}
                                </ul>

                            </BoxWithHeading>

                            <BoxWithHeading className="p-0 col-span-1 md:col-span-2 text-[13px]">
                                <TableWithGrid
                                    rows={selectedComponents}
                                    onUpdate={handleRowUpdate}
                                    bloodGroupOptions={bloodGroupOptions}
                                    rhFactorOptions={rhFactorOptions}
                                    rowErrors={rowErrors}
                                />
                            </BoxWithHeading>
                        </div>
                    </div></>)}
            </div>
        </>
    );
};

export default BulkRequest;
