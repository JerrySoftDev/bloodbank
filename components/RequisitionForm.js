import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Input from "./atoms/Input";
import Select from "./atoms/Select";
import Label from "./atoms/Label";
import BoxWithHeading from "./atoms/BoxWithHeading";
import TextArea from "./atoms/TextArea";
import Button from "./atoms/Button";
import moment from "moment";
import PopupModal from "./atoms/PopupModal";
import toast from "react-hot-toast";
import RequestedListContent from "./RequestedListContent";
const baseURL = process.env.NEXT_PUBLIC_API_BASE;

const validationSchema = yup.object({
    patientName: yup.string()
        .required("Patient Name is required")
        .max(250, "Patient Name must be less than 250 characters"),
    age: yup.number()
        .required("Age is required")
        .max(120, "Age must be less than or equal to 120")
        .min(0, "Age cannot be negative"),
    dob: yup.string().required("Date of birth is required").nullable(),
    gender: yup
        .string()
        .required("Gender is required"),
    degreeOfUrgency: yup
        .string()
        .required("Degree of Urgency is required"),
    componentData: yup
        .string()
        .required("Component Data is required"),
    qty: yup.string()
        .required("Qty is required"),
    remarks: yup.string().required("Remarks are required"),
}).required();

const RequisitionForm = ({ fetchDropdownDataByType, dropdownData }) => {
    const { handleSubmit, formState: { errors }, register, setValue, watch, reset } = useForm({
        resolver: yupResolver(validationSchema),
    });
    const [patientName, setPatientName] = useState("");
    const [facilityName, setFacilityName] = useState("");
    const [mobile, setMobile] = useState("");
    const [email, setEmail] = useState("");
    const [age, setAge] = useState("");
    const [qty, setQty] = useState(0);
    const [dob, setDob] = useState(null);
    const [rhFactor, setRhFactor] = useState(0);
    const [gender, setGender] = useState("");
    const [locationID, setLocationID] = useState("")
    const [requestPrivateHealthFacilityId, setRequestPrivateHealthFacilityId] = useState(null)


    const [showTransfusionHistory, setShowTransfusionHistory] = useState(false);
    const [bloodGroup, setBloodGroup] = useState(0)
    const [ptInr, setPtInr] = useState(0); // Stores PT/INR value
    const [aptt, setAptt] = useState(0); // Stores APTT value
    const [hemoglobin, setHemoglobin] = useState(0); // Stores Hemoglobin value
    const [plateletCount, setPlateletCount] = useState(0);
    const [reasonOfTransfusion, setReasonOfTransfusion] = useState(""); // Stores reason for transfusion
    const [clinicalDiagnosis, setClinicalDiagnosis] = useState("");
    const [showPregnancyHistory, setShowPregnancyHistory] = useState(false);
    const [historyOfPregnancy, setHistoryOfPregnancy] = useState("");
    const [componentData, setComponentData] = useState("")
    const [dateOfRequest, setDateOfRequest] = useState(
        moment().format("DD/MMM/YYYY")
    );
    const [cartItems, setCartItems] = useState([]);  // Cart state to store added items
    const [isPopupOpen, setIsPopupOpen] = useState(false);
    const [allDoctors, setAllDoctors] = useState([]);
    const [specialties, setSpecialties] = useState([]);
    const [primaryDoctor, setPrimaryDoctor] = useState([]);
    const [doctorInput, setDoctorInput] = useState('');
    const [specialty, setSpecialty] = useState(null);
    const [isManualEntry, setIsManualEntry] = useState(false);
    const [showDoctorSuggestions, setShowDoctorSuggestions] = useState(false);
    const [bloodOptions, setBloodOptions] = useState([]);
    const [rhFactorOptions, setRhFactorOptions] = useState([]);
    const [componentOptions, setComponentOptions] = useState([]);
    const [genderOptions, setGenderOptions] = useState([]);
    const [prevReaction, setPrevReaction] = useState("");
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    const [fromDate, setFromDate] = useState(moment().format("DD/MMM/YYYY"));
    const [toDate, setToDate] = useState(moment().format("DD/MMM/YYYY"));
    const [allRequests, setAllRequests] = useState([]);
    const [filteredRequests, setFilteredRequests] = useState([]);

    const [isViewMode, setIsViewMode] = useState(false);
    const [prevBloodGroup, setPrevBloodGroup] = useState("");
    const [prevRhFactor, setPrevRhFactor] = useState("");
    const [loadingRequests, setLoadingRequests] = useState(false);


    useEffect(() => {
        if (dropdownData && dropdownData.doctors) {
            setAllDoctors(dropdownData.doctors);
            setBloodOptions(dropdownData.bloodGroups)
            setRhFactorOptions(dropdownData.rhFactors)
            setComponentOptions(dropdownData.components)
            setGenderOptions(dropdownData.genders)
            setSpecialties(dropdownData.specialties)
        }
    }, [dropdownData]);


    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("userDetails"));
        if (user) {
            const { FacilityName, MobileNO, EmailID, LocationID, Id } = user;
            setFacilityName(FacilityName);
            setMobile(MobileNO);
            setEmail(EmailID);
            setLocationID(LocationID);
            setRequestPrivateHealthFacilityId(Id)
        } else {
            console.log("No user data found.");
        }
    }, []);


    const handleAddToCart = () => {
        if (!componentData || !qty) {
            return;
        }

        // Find the label from componentOptions
        const selectedComponent = componentOptions.find(
            (opt) => opt.value.toString() === componentData.toString()
        );

        const newItem = {
            component: componentData, // ID
            componentLabel: selectedComponent?.label || componentData, // Name
            quantity: qty,
        };

        setCartItems((prevItems) => [...prevItems, newItem]);
        setComponentData(""); // Reset component
        setComponentData(null);
        setQty(""); // Reset quantity
    };


    // Remove item from cart
    const handleRemoveFromCart = (index) => {
        const updatedCart = cartItems.filter((_, i) => i !== index);
        setCartItems(updatedCart);
    };
    const handleDoctorChange = (value) => {
        // setDoctorInput(value);
        // const matches = allDoctors.filter((doc) =>
        //     doc.Name.toLowerCase().includes(value.toLowerCase())
        // );
        // setPrimaryDoctor(matches); // ✅ use this instead of setFilteredDoctors
        // setShowDoctorSuggestions(true);
        // setIsManualEntry(true);
        setDoctorInput(value); // Only store what the user typed
        setIsManualEntry(true);
    };


    const handleDoctorSelect = (doctor) => {
        setDoctorInput(doctor.Name);
        setSelectedDoctor(doctor.Id)

        const matchedSpecialty = specialties.find(
            (s) => s.value === doctor.SpecialisationId
        );

        if (matchedSpecialty) {
            setSpecialty(matchedSpecialty); // ✅ Set full object here
            setIsManualEntry(false);        // Disable editing
        } else {
            setSpecialty(null);
            setIsManualEntry(true);         // Enable editing
        }

        setShowDoctorSuggestions(false);
    };



    const calculateAge = (dob) => {
        const birthDate = moment(dob, "YYYY-MM-DD");
        const currentDate = moment();
        const calculatedAge = currentDate.diff(birthDate, "years");

        if (!isNaN(calculatedAge)) {
            setAge(calculatedAge.toString());
            setValue("age", calculatedAge.toString(), { shouldValidate: true });
        }
    };




    const handleDobChange = (formattedDate) => {
        setDob(formattedDate);
        const birthDate = moment(formattedDate, "DD/MMM/YYYY");
        const currentDate = moment();
        const calculatedAge = currentDate.diff(birthDate, "years");

        if (!isNaN(calculatedAge)) {
            setAge(calculatedAge.toString());
            setValue("age", calculatedAge.toString(), { shouldValidate: true });
        }
    };



    // Handle Age Change
    const handleAgeChange = (value) => {
        const ageValue = parseInt(value, 10);
        setAge(value);

        if (!isNaN(ageValue)) {
            const birthDate = moment().subtract(ageValue, "years").format("DD/MMM/YYYY");
            setDob(birthDate);
        }
    };


    const Degree = [
        { value: "0", label: "Select" },
        { value: "1", label: "Desperate" },
        { value: "2", label: "Urgent" },
        { value: "3", label: "Non-Urgent" },
        { value: "4", label: "Type and Screen" },
    ];
    const handleReload = () => {
        window.location.reload();
    };


    const onSubmit = async (data) => {
        if (!requestPrivateHealthFacilityId || requestPrivateHealthFacilityId === 0) {
            toast.error("Facility Id is missing. Please check and try again.");
            return;
        }

        if (cartItems.length === 0) {
            toast.error("Please add at least one component to the cart.");
            return;
        }

        const componentDetails = cartItems.map((item) => ({
            componentId: parseInt(item.component),
            qty: parseInt(item.quantity),
        }));

        const finalPayload = {
            requestPatientName: data.patientName,
            age: String(data?.age),
            requestAge:String(data?.age),
            requestDateOfBirth: moment(dob, "DD/MMM/YYYY").toISOString(),
            requestGenderId: parseInt(gender),
            bloodGroupId: bloodGroup,
            rhFactor: parseInt(rhFactor),
            pt: parseFloat(ptInr) || 0,
            aptt: parseFloat(aptt) || 0,
            hemoglobin: parseFloat(hemoglobin) || 0,
            plateletCount: parseFloat(plateletCount) || 0,
            reasonForTransfusion: reasonOfTransfusion,
            clinicalDiagnosis: clinicalDiagnosis,
            everPregnant: showPregnancyHistory,
            pregnancyHistory: showPregnancyHistory ? historyOfPregnancy : "",
            previousTransHistory: showTransfusionHistory,
            prevBloodGroup: showTransfusionHistory ? parseInt(prevBloodGroup) : 0,
            prevRHFactor: showTransfusionHistory ? parseInt(prevRhFactor) : 0,
            prevReaction: prevReaction,
            remarks: data.remarks,
            requestIsDobAge: moment(dob, "DD/MMM/YYYY").format("YYYY-MM-DD"),
            requestAgeTypeId: 1,
            requestPrivateHealthFacilityId: requestPrivateHealthFacilityId,
            doctorId: selectedDoctor ?? 0,
            stationId: 0,
            regno: 0,
            ipid: 0,
            iaCode: "",
            reqOutSide: true,
            transfusionDate: new Date().toISOString(),
            priority: parseInt(data.degreeOfUrgency) || 0,
            operatorId: 0,
            locationId: 0,
            groupId: 0,
            tBillFO: 0,
            orderNo: "",
            specid: specialty?.value || 0,
            componentDetails: componentDetails,
            LocationID: locationID
        };


        try {
            const response = await fetch(`${baseURL}/BloodBank/RaiseBloodRequest`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(finalPayload),
            });

            const result = await response.json();

            if (response.ok && result?.success) {
                toast.success("Request submitted successfully!");
                reset();
                setTimeout(() => {
                    handleReload()
                }, 3000);
            } else {
                toast.error(result?.message || "Submission failed. Please try again.");
            }
        } catch (err) {
            toast.error("Something went wrong while submitting. Please check your network or console.");
        }
    };


    const onError = (errors) => {
        toast.error("Please fill all required fields correctly");
    };

    useEffect(() => {
        const today = moment().format("DD/MMM/YYYY");
        setDateOfRequest(today);
        setValue("dateOfRequest", today);
    }, []);

    const fetchRequestList = async () => {
        setLoadingRequests(true);
        try {
            const response = await fetch(`${baseURL}/BloodBank/GetOrderDetails`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestPrivateHealthFacilityId) // No params needed
            });

            const result = await response.json();

            if (result?.value) {
                const parsed = JSON.parse(result.value);
                setAllRequests(parsed);
            } else {
                toast.error(result?.resultMessage || "No data found.");
            }
        } catch (err) {
            toast.error("Error fetching request list.");
            console.error("Fetch error:", err);
        } finally {
            setLoadingRequests(false);
        }
    };



    // useEffect(() => {
    //     // if (isPopupOpen && allRequests.length === 0) {
    //     //     fetchRequestList();
    //     // }
    //     fetchRequestList();
    // }, []);

    useEffect(() => {
        const from = moment(fromDate, "DD/MMM/YYYY").startOf("day");
        const to = moment(toDate, "DD/MMM/YYYY").endOf("day");

        const filtered = allRequests.filter((req) => {
            const requestDate = moment(req.OrderCreatedOn);
            return requestDate.isBetween(from, to, null, "[]");
        });

        setFilteredRequests(filtered);
    }, [fromDate, toDate, allRequests]);

    const getOptionValue = (options, id) => {
        const match = options.find(opt => opt.value === String(id));
        return match?.value || "";
    };

    const handleRequestSelect = (req) => {
        setIsPopupOpen(false);
        setIsViewMode(true);

        // Map API data to form fields
        setPatientName(req.RequestPatientName ? req.RequestPatientName : "--");
        setDob(moment(req.DateOfBirth).format("DD/MMM/YYYY"));
        setAge(req.Age);
        setGender(req.GenderId?.toString());
        setValue("remarks", req.Remarks || "");
        setSpecialty({ value: req.SpecialtyId, label: req.SpecialtyName });
        setBloodGroup(req.BloodGroupId);
        setRhFactor(req.RHFactor);
        setReasonOfTransfusion(req.ReasonForTransfusion || "");
        setClinicalDiagnosis(req.ClinicalDiagnosis || "");
        setShowPregnancyHistory(req.EverPregnant);
        setHistoryOfPregnancy(req.PregnancyHistory || "");
        setShowTransfusionHistory(req.PreviousTransfusionHistory);
        setPtInr(req.PT);
        setAptt(req.APTT);
        setHemoglobin(req.Hemoglobin);
        setPlateletCount(req.PlateletCount);
        setClinicalDiagnosis(req.ClinicalDiagnosisHistory);
        setPrevReaction(req.PrevReactionRemark)
        setPrevBloodGroup(req.PrevBloodGroup);
        setPrevRhFactor(req.PrevRHFactor);
        setFacilityName(req.PrivateFacilityName)
        setGender(getOptionValue(genderOptions, req.GenderId));
        setValue("gender", getOptionValue(genderOptions, req.RequestGenderId));
        setValue("degreeOfUrgency", getOptionValue(Degree, req.Priority));


        const updatedCartItems = (req.ComponentDetails || []).map((item) => {
            const matchedComponent = componentOptions.find(
                (comp) => comp.value.toString() === item.ComponentId.toString()
            );

            return {
                component: item.ComponentId,
                componentLabel: matchedComponent?.label || `ID: ${item.ComponentId}`,
                quantity: item.Qty,
            };
        });
        setCartItems(updatedCartItems);

        const matchedDoctor = allDoctors.find((doc) => doc.Id === req.DoctorId);

        setSelectedDoctor(req.DoctorId); // Store ID (optional)
        setDoctorInput(matchedDoctor?.Name || ""); // Set name in input
        setShowDoctorSuggestions(false); // Hide suggestions

        // Optional: If you want to auto-set specialty
        const matchedSpecialty = specialties.find((s) => s.value === req.Specid);
        setSpecialty(matchedSpecialty || null);
    };



    return (
        <section>
            <form onSubmit={handleSubmit(onSubmit, onError)}>
                <div className="grid grid-cols-1 relative sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
                    <div className="flex gap-3 mb-0 z-20 -top-11 right-0 md:absolute md:right-0">
                        <button  type="button" onClick={(e) => { e.preventDefault(); setIsPopupOpen(true); fetchRequestList(); }} className="bg-gray-200 text-[13px] rounded-sm px-3"  title="Requested List" >Requested List</button>
                        <button type="submit"><i className="fa-solid fa-file-fragment text-xl text-[#4DA59B]" disabled={isViewMode} title="Save"></i></button>
                        <button type="button" onClick={(e) => { e.preventDefault(); handleReload() }} title="Refresh"><i className="fa-solid fa-rotate text-xl text-[#4DA59B]"></i></button>
                    </div>
                    <div>
                        <Label>Private Health Facility:</Label>
                        <Input
                            id="facility"
                            type="text"
                            value={facilityName}
                            isDisabled={true}
                        />
                    </div>
                    <div>
                        <Label>Mobile Number:</Label>
                        <Input
                            id="mobile"
                            type="text"
                            value={mobile}
                            isDisabled={true}
                        />

                    </div>
                    <div>
                        <Label>Email:</Label>
                        <Input
                            id="email"
                            type="text"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            isDisabled={true}
                        />
                    </div>
                    <div>
                        <Label>* Patient Name:</Label>
                        <Input
                            id="patientName"
                            type="text"
                            placeholder="Enter Patient Name"
                            value={patientName}
                            onChange={(e) => {
                                setPatientName(e.target.value);
                                setValue("patientName", e.target.value);
                            }}
                            maxLength={250}
                            error={!!errors.patientName} // Pass error state
                            errorMessage={errors.patientName?.message} // Pass error message
                            isDisabled={isViewMode}
                        />
                    </div>
                    <div>
                        <Label>* DOB:</Label>
                        <Input
                            id="dob"
                            type="date"
                            placeholder="DD/MMM/YYYY"
                            value={dob ? moment(dob, "DD/MMM/YYYY").format("YYYY-MM-DD") : ""}
                            onChange={(e) => {
                                const formattedDate = e.target.value; // Get formatted date
                                handleDobChange(formattedDate); // Update DOB and calculate age
                                setValue("dob", formattedDate, { shouldValidate: true }); // Trigger validation for DOB
                            }}
                            error={!!errors.dob}
                            errorMessage={errors.dob?.message}
                            // max={moment().format("DD/MMM/YYYY")}
                            max={moment().format("YYYY-MM-DD")}
                            isDisabled={isViewMode}
                        />

                    </div>
                    <div>
                        <Label>* Age(Yrs):</Label>
                        <Input
                            id="age"
                            type="number"
                            placeholder="Enter Your Age"
                            value={age}
                            onChange={(e) => {
                                handleAgeChange(e.target.value); // Update age and DOB
                                setValue("age", e.target.value, { shouldValidate: true }); // Trigger validation
                            }}
                            error={!!errors.age}
                            errorMessage={errors.age?.message}
                            isDisabled={isViewMode}
                        />
                    </div>

                    <div>
                        <Label>* Gender:</Label>
                        <Select
                            id="gender"
                            options={genderOptions}
                            value={gender}
                            onChange={(value) => {
                                setGender(value);
                                setValue("gender", value, { shouldValidate: true }); // Trigger validation
                            }}
                            error={!!errors.gender} // Pass error state
                            errorMessage={errors.gender?.message} // Pass error message
                            isDisabled={isViewMode}
                        />
                    </div>
                </div>

                <div className="mt-6">
                    <BoxWithHeading heading="Requisition Details">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4">
                            <div>
                                <Label>* Degree of Urgency:</Label>
                                <Select
                                    id="degreeOfUrgency"
                                    options={Degree}
                                    value={watch("degreeOfUrgency")}
                                    onChange={(value) => {
                                        setValue("degreeOfUrgency", value, { shouldValidate: true });
                                    }}
                                    error={!!errors.degreeOfUrgency}
                                    errorMessage={errors.degreeOfUrgency?.message}
                                    isDisabled={isViewMode}
                                />
                            </div>
                            <div>
                                <Label>* Date of Request:</Label>
                                <Input
                                    {...register("dateOfRequest")}
                                    type="date"
                                    value={moment(dateOfRequest, "DD/MMM/YYYY").format("YYYY-MM-DD")}
                                    onChange={(e) => {
                                        const formattedDate = moment(e.target.value).format("DD/MMM/YYYY");
                                        setDateOfRequest(formattedDate);
                                        setValue("dateOfRequest", formattedDate, { shouldValidate: true });
                                    }}
                                    isDisabled={isViewMode}
                                />


                            </div>

                            <div className="relative">
                                <Label>Primary Doctor:</Label>
                                <Input
                                    id="primaryDoctor"
                                    type="text"
                                    placeholder="Enter Primary Doctor"
                                    value={doctorInput}
                                    onChange={(e) => handleDoctorChange(e.target.value)}
                                    maxLength={250}
                                    onBlur={() => setTimeout(() => setShowDoctorSuggestions(false), 200)}
                                    onFocus={() => {
                                        if (primaryDoctor.length > 0) setShowDoctorSuggestions(true);
                                    }}
                                    isDisabled={isViewMode}
                                />
                                {showDoctorSuggestions && primaryDoctor.length > 0 && (
                                    <ul className="absolute text-[13px] z-10 w-full bg-white border rounded shadow mt-1 max-h-40 overflow-auto">
                                        {primaryDoctor.map((doctor, index) => (
                                            <li
                                                key={index}
                                                className="p-2 cursor-pointer hover:bg-gray-100"
                                                onClick={() => handleDoctorSelect(doctor)}
                                            >
                                                {doctor.Name}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            <div className="">
                                <Label>Specialty:</Label>
                                <Select
                                    options={specialties}
                                    value={specialty?.value || ""}
                                    onChange={(val) => {
                                        const matched = specialties.find((s) => s.value === val);
                                        setSpecialty(matched || null);
                                    }}
                                    isDisabled={isViewMode}
                                />
                            </div>
                        </div>
                    </BoxWithHeading>
                </div>
                <div className="mt-3">
                    <BoxWithHeading >
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            <div>
                                <Label>Blood Group:</Label>
                                <Select
                                    id="bloodGroup"
                                    options={bloodOptions}
                                    value={bloodGroup}
                                    onChange={(value) => setBloodGroup(value)}
                                    isDisabled={isViewMode}
                                />

                            </div>
                            <div>
                                <Label>RH Factor:</Label>
                                <Select
                                    id="rhFactor"
                                    options={rhFactorOptions}
                                    value={rhFactor}
                                    onChange={(value) => setRhFactor(value)}
                                    isDisabled={isViewMode}
                                />
                            </div>
                            <div>
                                <Label>PT/INR:</Label>
                                <Input
                                    type="number"
                                    step="any"
                                    value={ptInr}
                                    onChange={(e) => setPtInr(e.target.value)}
                                    placeholder="Enter PT/INR"
                                    isDisabled={isViewMode}
                                />
                            </div>
                            <div>
                                <Label>APTT:</Label>
                                <Input
                                    type="number"
                                    step="any"
                                    value={aptt}
                                    onChange={(e) => setAptt(e.target.value)}
                                    placeholder="Enter APTT"
                                    isDisabled={isViewMode}
                                />
                            </div>
                            <div>
                                <Label>Hemoglobin:</Label>
                                <Input
                                    type="number"
                                    step="any"
                                    value={hemoglobin}
                                    onChange={(e) => setHemoglobin(e.target.value)} // Allows manual entry
                                    placeholder="Enter Hemoglobin Value"
                                    isDisabled={isViewMode}
                                />
                            </div>
                            <div>
                                <Label>Platelet Count:</Label>
                                <Input
                                    type="number"
                                    step="any"
                                    value={plateletCount}
                                    onChange={(e) => setPlateletCount(e.target.value)} // Allows manual entry
                                    placeholder="Enter Platelet Count"
                                    isDisabled={isViewMode}
                                />
                            </div>

                        </div>
                    </BoxWithHeading>
                </div>

                <div className="mt-3">
                    <BoxWithHeading >
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-4">
                            <div>
                                <Label>Reason of Transfusion:</Label>
                                <Input
                                    type="text"
                                    value={reasonOfTransfusion}
                                    onChange={(e) => setReasonOfTransfusion(e.target.value)}
                                    placeholder="Enter Reason for Transfusion"
                                    isDisabled={isViewMode}
                                />
                            </div>
                            <div>
                                <Label>Clinical Diagnosis with short History:</Label>
                                <Input
                                    type="text"
                                    value={clinicalDiagnosis}
                                    onChange={(e) => setClinicalDiagnosis(e.target.value)}
                                    placeholder="Enter Clinical Diagnosis"
                                    isDisabled={isViewMode}
                                />
                            </div>
                        </div>
                    </BoxWithHeading>
                </div>

                <div className="mt-6">
                    <BoxWithHeading heading='Transfusion History'>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-4">
                            <div>
                                <div className="flex gap-1 text-gray-700 text-sm mb-2 duration-100">
                                    <input
                                        type="checkbox"
                                        id="hisPre"
                                        className="cursor-pointer"
                                        checked={showTransfusionHistory}
                                        onChange={(e) => setShowTransfusionHistory(e.target.checked)}
                                        disabled={isViewMode}
                                    />
                                    <label htmlFor='hisPre' className="cursor-pointer">History of Previous Transfusion</label>
                                </div>
                                {showTransfusionHistory && (
                                    <div className="flex gap-2 flex-col duration-80">
                                        <div>
                                            <Label htmlFor="rhFactor">Blood Group:</Label>
                                            <Select
                                                id="prevBloodGroup"
                                                options={bloodOptions}
                                                value={prevBloodGroup}
                                                onChange={(value) => setPrevBloodGroup(value)}
                                                isDisabled={isViewMode}
                                            />
                                        </div>
                                        <div>
                                            <Label htmlFor="rhFactor">Rh Factor:</Label>
                                            <Select
                                                id="prevRhFactor"
                                                options={rhFactorOptions}
                                                value={prevRhFactor}
                                                onChange={(value) => setPrevRhFactor(value)}
                                                isDisabled={isViewMode}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                            {showTransfusionHistory && (
                                <div>
                                    <Label>Reaction, if any:</Label>
                                    <TextArea
                                        id="prevReaction"
                                        placeholder="Enter history details..."
                                        className="h-auto"
                                        value={prevReaction}
                                        onChange={(e) => setPrevReaction(e.target.value)}
                                        isDisabled={isViewMode}
                                    />

                                </div>
                            )}
                        </div>
                    </BoxWithHeading>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12  gap-4 ">
                    <div className="mt-6 col-span-1 sm:col-span-1 lg:col-span-7">
                        <BoxWithHeading heading='Women Patient'>
                            <div className="flex flex-col md:flex-row gap-1 md:gap-7 items-start md:items-center w-full">
                                <div className="flex gap-1  text-gray-700 text-sm mb-2 whitespace-nowrap">
                                    <input
                                        type="checkbox"
                                        id="pregy"
                                        className="cursor-pointer"
                                        checked={showPregnancyHistory}
                                        onChange={(e) => setShowPregnancyHistory(e.target.checked)}
                                        disabled={isViewMode || gender === 1}
                                    />
                                    <label htmlFor='pregy' className="cursor-pointer">Has she ever been Pregnant</label>
                                </div>
                                {showPregnancyHistory && (<div className="w-full">
                                    <Label htmlFor="rhFactor" className={`cursor-pointer ${gender === "1" ? "opacity-50" : ""}`}>History of Pregnancy:</Label>
                                    <Input
                                        type="text"
                                        value={historyOfPregnancy}
                                        onChange={(e) => setHistoryOfPregnancy(e.target.value)}
                                        placeholder="Enter Pregnancy History"
                                        isDisabled={isViewMode}
                                    />
                                </div>)}
                            </div>
                        </BoxWithHeading>
                        <BoxWithHeading heading='Request List' className="mt-6">
                            <div className="flex md:flex-row flex-col gap-3 items-start w-full">
                                <div className="w-full">
                                    <Label htmlFor="rhFactor">* Component:</Label>
                                    <Select
                                        id="componentData"
                                        options={componentOptions}
                                        value={componentData ?? ""}
                                        onChange={(value) => {
                                            setComponentData(value);
                                            setValue("componentData", value, { shouldValidate: true });
                                        }}
                                        error={!!errors.componentData}
                                        errorMessage={errors.componentData?.message}
                                        isDisabled={isViewMode}
                                    />

                                </div>
                                <div className="w-full">
                                    <Label>* Qty:</Label>
                                    <Input
                                        id="qty"
                                        type="number"
                                        placeholder="Enter Your Qty"
                                        value={qty}
                                        step="1"
                                        onChange={(e) => {
                                            // setQty(e.target.value);
                                            // setValue("qty", e.target.value, { shouldValidate: true });
                                            const value = e.target.value;
                                            if (/^\d*$/.test(value)) {
                                            setQty(value);
                                            setValue("qty", value, { shouldValidate: true });
                                            }
                                        }}
                                        error={!!errors.qty}
                                        errorMessage={errors.qty?.message}
                                        isDisabled={isViewMode}
                                    />
                                </div>
                                <Button
                                    label="Add To Cart"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        handleAddToCart();
                                    }}
                                    variant="tablebtn"
                                    className="self-end rounded w-auto text-[11.7px] whitespace-nowrap h-fit bg-[#4DA59B]"
                                    isDisabled={isViewMode}
                                />
                            </div>
                        </BoxWithHeading>
                    </div>

                    <BoxWithHeading className="mt-6 col-span-1 text-[14px] sm:col-span-1 lg:col-span-5 h-auto bg-gray-50">
                        <div className="grid grid-cols-3 bg-gray-100 py-2 px-4 -mt-4 -mx-4">
                            <p>Component</p>
                            <p>Oty</p>
                            <p>Cancel</p>
                        </div>
                        {cartItems.map((item, index) => (
                            <div key={index} className="grid grid-cols-3 py-2 px-0 text-[13px] bg-white border-b border-gray-200">
                                <p>{item.componentLabel}</p>
                                <p>{item.quantity}</p>
                                {!isViewMode ? <p isDisabled={isViewMode}>
                                    <i class="fa-regular fa-circle-xmark text-red-500 cursor-pointer" onClick={() => handleRemoveFromCart(index)}></i>
                                </p> : <i class="fa-regular fa-circle-xmark text-red-500"></i>}
                            </div>
                        ))}
                    </BoxWithHeading>

                </div>
                <div className="mt-3">
                    <BoxWithHeading >
                        <div>
                            <div className="w-full">
                                <Label>* Remarks</Label>
                                <TextArea
                                    id="remarks"
                                    name="remarks"
                                    placeholder="Enter remarks..."
                                    {...register("remarks")}
                                    error={!!errors.remarks}
                                    errorMessage={errors.remarks?.message}
                                    isDisabled={isViewMode}
                                />

                            </div>
                        </div>
                    </BoxWithHeading>
                </div>
                <PopupModal
                    isOpen={isPopupOpen}
                    onClose={() => setIsPopupOpen(false)}
                    title="Requested List"
                >
                    <RequestedListContent
                        fromDate={fromDate}
                        toDate={toDate}
                        onFromDateChange={setFromDate}
                        onToDateChange={setToDate}
                        loadingRequests={loadingRequests}
                        filteredRequests={filteredRequests}
                        onRequestRowClick={handleRequestSelect}
                        Degree={Degree}
                    />
                </PopupModal>


            </form >

        </section >
    );
};

export default RequisitionForm;
