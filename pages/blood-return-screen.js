

import React, { useState } from "react";
import FilterBar from "../components/FilterBar";
import BloodReturnTable from "../components/BloodReturnTable";
import Header from "../components/Header";
import BoxWithHeading from "../components/atoms/BoxWithHeading";
import BloodReturnSearchTable from "../components/BloodReturnSearchTable";

const BloodReturnScreen = () => {
    const [filters, setFilters] = useState({
        fromDate: "",
        toDate: "",
        search: "",
        status: "All",
    });

    const handleFilterChange = (name, value) => {
        setFilters((prevFilters) => ({
            ...prevFilters,
            [name]: value,
        }));
    };

    // Sample data for the table
    const tableData = [
        {
            id: 1,
            issueNo: 2345,
            issuedDate: "20/Nov/2024",
            issuingFacility: "Jawaharlal Nehru Hospital",
            urgency: "Urgent",
            patientName: "SNAME Name",
            ageGender: "28 Year(s)/Male",
            bloodGroup: "B Positive",
            componentName: "Fresh Frozen Plasma",
            componentBloodGroup: "B Positive",
            doctor: "MAHADEV Shankar",
            specialty: "Orthopedics",
        },
        {
            id: 2,
            issueNo: 2346,
            issuedDate: "20/Nov/2024",
            issuingFacility: "Jawaharlal Nehru Hospital",
            urgency: "Desperate",
            patientName: "SNAME Name",
            ageGender: "28 Year(s)/Male",
            bloodGroup: "B Positive",
            componentName: "Cryoprecipitate",
            componentBloodGroup: "B Positive",
            doctor: "KARTHIK Suresh",
            specialty: "Liver & GI Sciences",
        },
        {
            id: 3,
            issueNo: 2347,
            issuedDate: "20/Nov/2024",
            issuingFacility: "Jawaharlal Nehru Hospital",
            urgency: "Non-Urgent",
            patientName: "SNAME Name",
            ageGender: "28 Year(s)/Male",
            bloodGroup: "AB Positive",
            componentName: "Packed Red Blood Cells",
            componentBloodGroup: "AB Positive",
            doctor: "MAHADEV Shankar",
            specialty: "Gastric Surgery",
        },
        {
            id: 4,
            issueNo: 2348,
            issuedDate: "20/Nov/2024",
            issuingFacility: "Victoria Hospital",
            urgency: "Non-Urgent",
            patientName: "SNAME Name",
            ageGender: "28 Year(s)/Male",
            bloodGroup: "A Negative",
            componentName: "Packed Red Blood Cells",
            componentBloodGroup: "A Negative",
            doctor: "MAHADEV Shankar",
            specialty: "Spine Services",
        },
    ];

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
                <BloodReturnTable data={tableData} filters={filters} />
                <BloodReturnSearchTable className='mt-4' />
            </div>
        </div>
    );
};

export default BloodReturnScreen;
