import React, { useEffect, useLayoutEffect, useState } from "react";
import { useRouter } from "next/router";
import Header from "../components/Header";
import RequisitionForm from "../components/RequisitionForm";
import toast from "react-hot-toast";
import Tabs from "../components/atoms/Tabs";
import BulkRequest from "../components/BulkResquest";
import BoxWithHeading from "../components/atoms/BoxWithHeading";
import FilterBar from "../components/FilterBar";
import BloodReturnTable from "../components/BloodReturnTable";
import BloodReturnSearchTable from "../components/BloodReturnSearchTable";
import moment from "moment";
const baseURL = process.env.NEXT_PUBLIC_API_BASE;

export default function Dashboard() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("Raise Patient Blood Request")
    const [isLoading, setIsLoading] = useState(false);
    const [listLoading, setListLoading] = useState(false);
    const [searchTableData, setSearchTableData] = useState([]);
    const [showSearchTable, setShowSearchTable] = useState(false);
    const [loaderSubmit, setLoaderSubmit] = useState(false)
    const [requestBlukList, setRequestBlukList] = useState(false)
    const [headerDetails, setHeaderDetails] = useState({})
    const { pathname } = router;
    const [tableData, setTableData] = useState([]);
    const [selectedIssueInfo, setSelectedIssueInfo] = useState([]);
    const [dropdownData, setDropdownData] = useState({
        components: [],
        bloodGroups: [],
        rhFactors: [],
        facilities: [],
    });

    const [filters, setFilters] = useState({
        fromDate: moment().format("DD/MMM/YYYY"),
        toDate: moment().format("DD/MMM/YYYY"),
        search: "",
        status: "All",
    });

    const [isAuthorized, setIsAuthorized] = useState(false);
    const [userDetailsStr, setUserDetailsStr] = useState([])
    // const userDetailsStr = localStorage.getItem('UserDetails');
// const userDetails = userDetailsStr ? JSON.parse(userDetailsStr) : null;
    
    




    useEffect(() => {
        if (pathname === '/dashboard') {
            const userDataString = localStorage.getItem("userDetails");

            if (userDataString) {
                try {
                    const userData = JSON.parse(userDataString); // Parse the string into an object

                    // Ensure that the expected properties exist in the parsed data
                    if (userData.FacilityName && userData.AddressOfFacility) {
                        setHeaderDetails({
                            name: userData.FacilityName,
                            address: userData.AddressOfFacility,
                            LocationID: userData.LocationID
                        });
                    } else {
                        console.error("Missing expected properties in userData.");
                    }
                } catch (error) {
                    console.error("Error parsing user data:", error);
                    toast.error("There was an error loading your user data.");
                    router.push("/login");
                }
            } else {
                toast.error("You must be logged in to access the dashboard!");
                router.push("/login");
            }
        }
    }, [pathname]);


    useEffect(() => {
        const userData = localStorage.getItem("userDetails"); // check localStorage instead of sessionStorage
        if (!userData) {
            toast.error("You must be logged in to access the dashboard!");
            router.push("/login");
        }
    }, []);


    const handleLogout = () => {
        sessionStorage.clear();
        localStorage.removeItem("dropdownFetched")
        localStorage.removeItem("userDetails"); // ✅ only removes login info
        toast.success("You have been logged out.");
        router.push("/login");
    };

    const tabs = ["Raise Patient Blood Request", "Raise Bulk Request", "Return Blood"];

    const handleReload = () => {
        window.location.reload();
    };

    const getHeaderTitle = () => {
        switch (activeTab) {
            case "Raise Patient Blood Request":
                return "Private Patient Blood Requisition Form";
            case "Raise Bulk Request":
                return "Bulk Blood Requisition Form";
            case "Return Blood":
                return "Return Blood Issued to Patients";
            default:
                return "Dashboard";
        }
    };

    const fetchDropdownDataByType = async (type) => {
        try {
            const response = await fetch(`${baseURL}/BloodBank/GetDropDownList?Type=${type}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch ${type}, status: ${response.status}`);
            }

            const result = await response.json();
            if (result.success && result.value) {
                try {
                    return JSON.parse(result.value);
                } catch (err) {
                    console.error("Failed to parse value:", result.value);
                    return [];
                }
            }

            return [];
        } catch (err) {
            console.error("fetchDropdownDataByType Error:", err);
            return [];
        }
    };


    useEffect(() => {
        const fetchAllDropdowns = async () => {
            const [doctors, specialties, bloodGroups, rhFactors, components, genders, facilities] = await Promise.all([
                fetchDropdownDataByType("GetDoctor"),
                fetchDropdownDataByType("GetSpecialty"),
                fetchDropdownDataByType("GetBloodGroup"),
                fetchDropdownDataByType("GetRhFactor"),
                fetchDropdownDataByType("GetComponent"),
                fetchDropdownDataByType("GetGender"),
                fetchDropdownDataByType("GetFacility")
            ]);

            setDropdownData({
                doctors,
                specialties: specialties.map(s => ({ value: s.Id, label: s.Name })),
                bloodGroups: bloodGroups.map(b => ({ value: b.Id ?? b.Value, label: b.Name ?? b.Label })),
                rhFactors: rhFactors.map(r => ({ value: r.Id ?? r.Value, label: r.Name ?? r.Label })),
                components: components.map(c => ({ value: c.Id ?? c.Value, label: c.ComponentName ?? c.Label })),
                genders: genders.map(g => ({ value: g.Id ?? g.Value, label: g.Name ?? g.Label })),
                facilities: facilities.map(f => ({ value: f.Id ?? f.Value, label: f.Name ?? f.Label }))
            });
        };

        fetchAllDropdowns();
    }, []);


    // the code is start here for return blood tab ===============================================================


    const fetchReturnBloodData = async (payload) => {
        try {
            setListLoading(true);

            const response = await fetch(`${baseURL}/BloodBank/IssueReturnRequest`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const result = await response.json();
            if (result?.success && result?.value) {
                const parsed = JSON.parse(result.value);
                setTableData(parsed || []);
                
            } else {
                toast.error(result?.resultMessage || "No record found.");
            }
        } catch (err) {
            console.error("API Error:", err);
            toast.error("Error fetching return blood data.");
        } finally {
            setListLoading(false);
        }
    };


    useEffect(() => {
        if (activeTab !== "Return Blood") return;

        const isFromValid = moment(filters.fromDate, "DD/MMM/YYYY", true).isValid();
        const isToValid = moment(filters.toDate, "DD/MMM/YYYY", true).isValid();

         setUserDetailsStr(localStorage.getItem('UserDetails'));
// const userDetails = userDetailsStr ? JSON.parse(userDetailsStr) : null;
 console.log("private facility id ", JSON.parse(localStorage.getItem("userDetails") || "{}").Id);
//  const userDetails = userDetailsStr ? JSON.parse(userDetailsStr) : null;
 const pvtFacId = JSON.parse(localStorage.getItem("userDetails") || "{}").Id;   
 // const pvtFacId = userDetails?.Id;
        // console.log("private facility id ", userDetails?.Id);
        if (!isFromValid || !isToValid) return;

        const payload = {
            FromDate: moment(filters.fromDate, "DD/MMM/YYYY").format("YYYY-MM-DD"),
            ToDate: moment(filters.toDate, "DD/MMM/YYYY").format("YYYY-MM-DD"),
            UHID: 0,
            Iacode: "",
            LocId: headerDetails?.LocationID || 0,
            PrivateHealthFacilityId: pvtFacId || 1
        };

        fetchReturnBloodData(payload);
    }, [
        filters.fromDate,
        filters.toDate,
        headerDetails.LocationID,
        activeTab
    ]);


    const onFilterChange = (name, value) => {
        setFilters((prevFilters) => {
            let updatedValue;

            switch (name) {
                case "status":
                    updatedValue = typeof value === "string" ? value : value?.value || "All";
                    break;

                case "fromDate":
                case "toDate":
                    updatedValue = value?.target?.value || "";
                    break;

                case "search":
                    updatedValue = value;
                    break;

                default:
                    updatedValue = value?.target?.value || value;
            }

            return { ...prevFilters, [name]: updatedValue };
        });

        setShowSearchTable(false);
    };



    const handleIssuedDateClick = async (orderId, item) => {
        setIsLoading(true);
        setSelectedIssueInfo(item)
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
                setSearchTableData(parsedData); // ✅ Pass full API response to component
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



    const filteredData = tableData.filter((item) => {
        const from = filters.fromDate ? moment(filters.fromDate, "DD/MMM/YYYY") : null;
        const to = filters.toDate ? moment(filters.toDate, "DD/MMM/YYYY") : null;
        const issuedDate = moment(item.OrderCreatedOn);

        const isWithinDateRange =
            (!from || issuedDate.isSameOrAfter(from, "day")) &&
            (!to || issuedDate.isSameOrBefore(to, "day"));

        const urgencyLabel = item.Priority;

        const matchesStatus = filters.status === "All" || urgencyLabel === filters.status;

        const matchesSearch =
            !filters.search ||
            Object.values(item).join(" ").toLowerCase().includes(filters.search.toLowerCase());

        return isWithinDateRange && matchesStatus && matchesSearch;
    });


    useLayoutEffect(() => {
        const role = localStorage.getItem("userRoleType");

        if (role === "true") {
            setIsAuthorized(true); // blood-request allowed
        } else {
            router.replace("/404"); // organizer or unknown not allowed
        }
    }, []);

    if (!isAuthorized) return null;;
    return (
        <>
            {loaderSubmit && <div className="w-full h-full fixed bg-[rgba(0,0,0,0.7)] z-50 flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-500"></div>
            </div >
            }
            <div className="min-h-screen">
                <Header
                    title={getHeaderTitle()}
                    userName={headerDetails?.name || "Private Hospital"}
                    userAddress={headerDetails?.address}
                    onLogout={handleLogout}
                    handleReload={handleReload}
                    activeTab={activeTab}

                />
                <main className="p-6">
                    <div className="relative">
                        {/* {renderButtons()} */}
                        <Tabs
                            tabs={tabs}
                            activeTab={activeTab}
                            onSelect={(tab) => setActiveTab(tab)}
                        />
                    </div>

                    <div className="mt-0 bg-white p-4 rounded shadow">
                        {activeTab === "Raise Patient Blood Request" && (
                            <RequisitionForm dropdownData={dropdownData} />
                        )}
                        {activeTab === "Raise Bulk Request" && (
                            <div className="">
                                <BulkRequest
                                    dropdownData={dropdownData}
                                    isLoading={isLoading}
                                    setLoaderSubmit={setLoaderSubmit}
                                    setRequestBlukList={setRequestBlukList}
                                    requestBlukList={requestBlukList}
                                    handleReload={handleReload}
                                />
                            </div>
                        )}
                        {activeTab === "Return Blood" && (
                            <div className="">
                                <BoxWithHeading heading='Blood Return Screen' className='mb-2'>
                                    <FilterBar filters={filters} onFilterChange={onFilterChange} />
                                </BoxWithHeading>
                                <BoxWithHeading>
                                    <BloodReturnTable
                                        data={filteredData}
                                        filters={filters}
                                        isLoading={listLoading}
                                        handleIssuedDateClick={handleIssuedDateClick}
                                        facilityName={headerDetails?.name}
                                    />

                                </BoxWithHeading>
                                {showSearchTable &&
                                    <BloodReturnSearchTable
                                        className='mt-4'
                                        isLoading={isLoading}
                                        componentDetails={searchTableData}
                                        components={dropdownData.components}
                                        headerInfo={selectedIssueInfo}
                                        LocationID={headerDetails?.LocationID}
                                    />
                                }
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </>

    );
}
