
import React, { useState, useEffect } from "react";

import FilterBar from "../components/FilterBar";
import BloodReturnTable from "../components/BloodReturnTable";
import Header from "../components/Header";
import BoxWithHeading from "../components/atoms/BoxWithHeading";
import BloodReturnSearchTable from "../components/BloodReturnSearchTable";
import moment from "moment";
import toast from "react-hot-toast";

const baseURL = process.env.NEXT_PUBLIC_API_BASE;
 
const BloodReturnScreen = () => {
    const [filters, setFilters] = useState({
        fromDate: moment().format("DD/MMM/YYYY"),
        toDate: moment().format("DD/MMM/YYYY"),
        search: "",
        status: "All",
    });

    const [tableData, setTableData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTableData, setSearchTableData] = useState([]);
    const [showSearchTable, setShowSearchTable] = useState(false);
    const [selectedIssueInfo, setSelectedIssueInfo] = useState({});
    const [userDetails, setUserDetails] = useState(null);
    const [headerDetails, setHeaderDetails] = useState({
        LocationID: 1 // Set default location ID
    });
    const userDetailsStr = localStorage.getItem('UserDetails');
 userDetails = userDetailsStr ? JSON.parse(userDetailsStr) : null;
     const [privateFacilityId, setPrivateFacilityId] = useState(localStorage.getItem('UserDetails')); 
    // Debug logging
    console.log("Current privateFacilityId state:", privateFacilityId);

    const validateDates = () => {
        const fromDate = moment(filters.fromDate, "DD/MMM/YYYY", true);
        const toDate = moment(filters.toDate, "DD/MMM/YYYY", true);
        
        if (!fromDate.isValid() || !toDate.isValid()) {
            toast.error("Please enter valid dates");
            return false;
        }
        
        if (fromDate.isAfter(toDate)) {
            toast.error("From date cannot be after To date");
            return false;
        }
        
        return true;
    };

    const handleFilterChange = (name, value) => {
        setFilters((prevFilters) => ({
            ...prevFilters,
            [name]: value,
        }));
    };


    const fetchReturnBloodData = async (payload) => {
    try {
        setIsLoading(true);
        const response = await fetch(`${baseURL}/BloodBank/IssueReturnRequest`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const result = await response.json();
        if (result?.success && result?.value) {
            const parsed = JSON.parse(result.value);
            setTableData(parsed || []);
            setPrivateFacilityId(payload.PrivateHealthFacilityId);
        } else {
            toast.error(result?.resultMessage || "No record found.");
        }
    } catch (err) {
        console.error("API Error:", err);
        toast.error("Error fetching return blood data.");
    } finally {
        setIsLoading(false);
    }
};

// Add useEffect to fetch data when filters change
useEffect(() => {
  

    const isFromValid = moment(filters.fromDate, "DD/MMM/YYYY", true).isValid();
    const isToValid = moment(filters.toDate, "DD/MMM/YYYY", true).isValid();

    if (!isFromValid || !isToValid) return;

        const payload = {
            FromDate: moment(filters.fromDate, "DD/MMM/YYYY").format("YYYY-MM-DD"),
            ToDate: moment(filters.toDate, "DD/MMM/YYYY").format("YYYY-MM-DD"),
            UHID: 0,
            Iacode: "",
            LocId: headerDetails?.LocationID || 0,
            PrivateHealthFacilityId: privateFacilityId
        };

    fetchReturnBloodData(payload);
}, [filters.fromDate, filters.toDate, headerDetails.LocationID]);

const handleIssuedDateClick = async (orderId, item) => {
    setIsLoading(true);
    console.log("privateFacilityId value:", privateFacilityId);
    console.log("item data:", item);
    setSelectedIssueInfo({
        ...item,
        PrivateFacilityId: privateFacilityId // Add PrivateFacilityId to the item
    });
    try {
        const payload = {
            OrderId: orderId,
            LocId: headerDetails?.LocationID || 0,
        };

        const response = await fetch(`${baseURL}/BloodBank/IssueReturnResponseDetail`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const result = await response.json();
        if (result.success && result.value) {
            const parsedData = JSON.parse(result.value);
            setSearchTableData(parsedData);
            setShowSearchTable(true);
        } else {
            toast.error(result?.resultMessage || "No return details found.");
        }
    } catch (err) {
        console.error("API error while fetching return details:", err);
        toast.error("Error fetching return details.");
    } finally {
        setIsLoading(false);
    }
};

    return (
        <div className="min-h-screen">
            <Header
                title="Return Blood Issued to Patients"
                userName="Private Hospital Cando"
                userAddress="Ramdev Cardiac Clinic"

            />
            <div className="p-6">
                <BoxWithHeading heading='Blood Return Screen' className='mb-4'>
                    <FilterBar filters={filters} onFilterChange={handleFilterChange} />
                </BoxWithHeading>
                <BloodReturnTable 
                    data={tableData} 
                    filters={filters} 
                    isLoading={isLoading}
                    handleIssuedDateClick={handleIssuedDateClick}
                    facilityName="Private Hospital Cando"
                />
                {showSearchTable && (
                    <BloodReturnSearchTable 
                        className='mt-4' 
                        isLoading={isLoading}
                        componentDetails={searchTableData}
                        headerInfo={selectedIssueInfo}
                        LocationID={headerDetails?.LocationID}
                        PrivateFacilityId={privateFacilityId}
                    />
                )}
                {console.log("Passing PrivateFacilityId to component:", privateFacilityId)}
            </div>
        </div>
    );
};

export default BloodReturnScreen;
