"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import Input from "./atoms/Input";
import Select from "./atoms/Select";
import Label from "./atoms/Label";
import BoxWithHeading from "./atoms/BoxWithHeading";
import * as yup from "yup";
import RequestedCampModal from "./RequestedCampModal";
import moment from "moment";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";



const baseURL = process.env.NEXT_PUBLIC_API_BASE;

const getToday = () => moment().format("DD/MMM/YYYY");
const getCurrentTime = () => moment().format("HH:mm");

const OrganizerSchema = yup.object().shape({
    mobileSite: yup.string().required("Mobile Site is required"),
    venue: yup.string().required("Venue is required"),
    preferredFromDate: yup
        .string()
        .required("Preferred From Date is required")
        .test("not-past-date", "Date cannot be in the past", (value) => {
            return moment(value, "DD/MMM/YYYY").isSameOrAfter(moment(), "day");
        }),
    preferredToDate: yup
        .string()
        .required("Preferred To Date is required")
        .test("not-past-date", "Date cannot be in the past", (value) => {
            return moment(value, "DD/MMM/YYYY").isSameOrAfter(moment(), "day");
        }),
    preferredFromTime: yup
        .string()
        .required("Preferred From Time is required")
        .test("not-past-time", "Time cannot be in the past", function (value) {
            const { preferredFromDate } = this.parent;
            return preferredFromDate !== getToday() || value >= getCurrentTime();
        }),
    preferredToTime: yup
        .string()
        .required("Preferred To Time is required")
        .test("not-past-time", "Time cannot be in the past", function (value) {
            const { preferredToDate } = this.parent;
            return preferredToDate !== getToday() || value >= getCurrentTime();
        }),
});

const OrganizerForm = () => {
    
 const router = useRouter();
    const [showModal, setShowModal] = useState(false);
    const [mobileSiteOptions, setMobileSiteOptions] = useState([]);
    const [venueOptions, setVenueOptions] = useState([]);
    const [userDetails, setUserDetails] = useState({});
    const [organizerTypeOptions, setOrganizerTypeOptions] = useState([]);
    const [organizerTypeId, setOrganizerTypeId] = useState(""); // <-- this will hold the selected value

    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        reset,
    } = useForm({
        resolver: yupResolver(OrganizerSchema),
        defaultValues: {
            mobileSite: "",
            venue: "",
            preferredFromDate: getToday(),
            preferredToDate: getToday(),
            preferredFromTime: getCurrentTime(),
            preferredToTime: getCurrentTime(),
        },
    });
    const mobileSiteValue = watch("mobileSite");
    const venueValue = watch("venue");


    const fetchDropdownOptions = async (type, locationId) => {
        try {
            const res = await fetch(`${baseURL}/BloodBank/GetDropDownList?Type=${type}&HsplocationId=${locationId}`);
            const result = await res.json();
            if (result?.value) {
                const parsed = JSON.parse(result.value);
                const data = parsed.map((item) => ({
                    value: item.Id?.toString() || item.Id || item.ID,
                    label: item.Name || item.OrganizerType || item.Venue_Name || item.MobileSiteName
                }));
                return data
            } else {
                return [];
            }
        } catch (err) {
            toast.error(`Failed to fetch ${type} options`);
            return [];
        }
    };

    useEffect(() => {
        const initData = async () => {
            try {
                const userDetailsData = localStorage.getItem("userDetails");
                if (!userDetailsData) return;

                const userData = JSON.parse(userDetailsData);
                setUserDetails(userData);

                const locationId = userData?.HspLocation || 7;
                const organizerTypeIdFromStorage = userData?.OrganizerType?.toString();

                if (locationId) {
                    const [organizerList, venueList, mobileSiteList] = await Promise.all([
                        fetchDropdownOptions("GetTFMOrganizerList", locationId),
                        fetchDropdownOptions("GetTFMVenueList", locationId),
                        fetchDropdownOptions("GetTFMMobileSiteList", locationId),
                    ]);
                    setOrganizerTypeOptions(organizerList);
                    setVenueOptions([...venueList, { value: "Other", label: "Other" }]);
                    setMobileSiteOptions([...mobileSiteList, { value: "Other", label: "Other" }]);

                    if (organizerTypeIdFromStorage) {
                        setOrganizerTypeId(organizerTypeIdFromStorage);
                    }
                }
            } catch (err) {
                console.error("Initialization error:", err);
            }
        };

        initData(); // ✅ load once on mount
    }, []);



    const onSubmit = async (formData) => {
        try {

            const payload = {
    
      id: 0,
    organizerId: userDetails?.Id || 0,
    organizerTypeId: organizerTypeId || 0, // Use the state value instead of formData
    emailAddress: userDetails?.EmailAddress || "", // Match the field name
    contactNumber: userDetails?.ContactDetails || "", // Match the field name
    mobileSiteId: formData.mobileSite === "Other" ? 0 : parseInt(formData.mobileSite),
    otherMobileSiteName: formData.mobileSite === "Other" ? formData.otherMobileSite || null : null, // Match field name
    venueId: formData.venue === "Other" ? 0 : parseInt(formData.venue),
    otherVenueName: formData.venue === "Other" ? formData.otherVenue || null : null, // Match field name
    preferredFromDate: moment(`${formData.preferredFromDate} ${formData.preferredFromTime}`).toISOString(),
    preferredToDate: moment(`${formData.preferredToDate} ${formData.preferredToTime}`).toISOString(),
    eventTime: `${formData.preferredFromTime}:00`,
    fromTime: `${formData.preferredFromTime}:00`,
    toTime: `${formData.preferredToTime}:00`,
    requestCreationDateTime: new Date().toISOString(),
    requestStatus: 0,
    isDeleted: false
};

            



            console.log("logging user details, ln:152 , components/OrganizerForm.js", userDetails);


             const res = await fetch(`${baseURL}/BloodBank/insert-update-organizer-request`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            // const res = await fetch(`${baseURL}/BloodBank/ProcessOrganizerRequest`, {
            //     method: "POST",
            //     headers: {
            //         "Content-Type": "application/json"
            //     },
            //     body: JSON.stringify(payload)
            // });

            const result = await res.json();
            if (result.result.success) {
                toast.success("Organizer request processed successfully!");
                reset(); // Clear the form
                 router.reload();
            } else {
                console.log("whats in here: ", result.result)
                toast.error(result?.errorStatus || "Failed to process organizer request.");
            }
        } catch (error) {
            toast.error("Something went wrong while saving organizer request.");
        }
    };



    return (
        <div className="relative">
            <div className="flex gap-3 justify-end mb-1">
                <button className="bg-gray-200 text-[13px] rounded-sm px-3" onClick={() => setShowModal(true)}>
                    Requested List
                </button>
                <button type="button" onClick={handleSubmit(onSubmit)} title="Save">
                    <i className="fa-solid fa-file-fragment text-xl text-[#4DA59B]"></i>
                </button>
                <button onClick={() => window.location.reload()} title="Refresh">
                    <i className="fa-solid fa-rotate text-xl text-[#4DA59B]"></i>
                </button>
            </div>

            <BoxWithHeading className="px-4 py-3 mb-4 bg-white">
                <div className="grid md:grid-cols-4 grid-cols-1 gap-4">
                    <div>
                        <Label>Organizer</Label>
                        <Input
                            label="Organizer"
                            value={userDetails.OrganizerName}
                            isDisabled
                            className="bg-gray-200"
                        />
                    </div>
                    <div>
                        <Label>Organizer Type</Label>
                        <Input
                            type="text"
                            isDisabled
                            value={
                                organizerTypeOptions.find(opt => opt.value === organizerTypeId)?.label || "dummy"
                            }
                            className="bg-gray-200"
                        />
                    </div>

                    <div>
                        <Label>E-mail Address</Label>
                        <Input
                            label="E-mail Address"
                            value={userDetails.EmailAddress}
                            isDisabled
                            className="bg-gray-200"
                        />
                    </div>
                    <div>
                        <Label>Contact No.</Label>
                        <Input
                            label="Contact No."
                            value={userDetails.ContactDetails}
                            isDisabled
                            className="bg-gray-200"
                        />
                    </div>
                </div>
            </BoxWithHeading>

            <BoxWithHeading className="bg-white">
                <div className="grid md:grid-cols-4 grid-cols-1 gap-4 mb-8">
                    <div>
                        <Label>Mobile Site</Label>
                        <Controller
                            name="mobileSite"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    id="mobileSite"
                                    options={mobileSiteOptions}
                                    error={!!errors.mobileSite}
                                    errorMessage={errors.mobileSite?.message}
                                />
                            )}
                        />
                    </div>
                    {mobileSiteValue === "Other" && (
                        <div>
                            <Label>Other Mobile Site</Label>
                            <Controller
                                name="otherMobileSite"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        type="text"
                                        placeholder="Enter other mobile site"
                                        error={!!errors.otherMobileSite}
                                        errorMessage={errors.otherMobileSite?.message}
                                    />
                                )}
                            />
                        </div>
                    )}

                    <div>
                        <Label>Venue</Label>
                        <Controller
                            name="venue"
                            control={control}
                            render={({ field }) => (
                                <Select
                                    {...field}
                                    id="venue"
                                    options={venueOptions}
                                    error={!!errors.venue}
                                    errorMessage={errors.venue?.message}
                                />
                            )}
                        />
                    </div>
                    {venueValue === "Other" && (
                        <div>
                            <Label>Other Venue</Label>
                            <Controller
                                name="otherVenue"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        type="text"
                                        placeholder="Enter other venue"
                                        error={!!errors.otherVenue}
                                        errorMessage={errors.otherVenue?.message}
                                    />
                                )}
                            />
                        </div>
                    )}

                </div>

                <div className="grid md:grid-cols-4 grid-cols-1 gap-4">
                    <div>
                        <Label>Preferred From Date</Label>
                        <Controller
                            name="preferredFromDate"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    type="date"
                                    minDate={true}
                                    error={!!errors.preferredFromDate}
                                    errorMessage={errors.preferredFromDate?.message}
                                />
                            )}
                        />
                    </div>
                    <div>
                        <Label>Preferred To Date</Label>
                        <Controller
                            name="preferredToDate"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    type="date"
                                    minDate={true}
                                    error={!!errors.preferredToDate}
                                    errorMessage={errors.preferredToDate?.message}
                                />
                            )}
                        />
                    </div>
                    <div>
                        <Label>Preferred From Time</Label>
                        <Controller
                            name="preferredFromTime"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    type="time"
                                    min={watch("preferredFromDate") === getToday() ? getCurrentTime() : undefined}
                                    error={!!errors.preferredFromTime}
                                    errorMessage={errors.preferredFromTime?.message}
                                />
                            )}
                        />
                    </div>
                    <div>
                        <Label>Preferred To Time</Label>
                        <Controller
                            name="preferredToTime"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    {...field}
                                    type="time"
                                    min={watch("preferredToDate") === getToday() ? getCurrentTime() : undefined}
                                    error={!!errors.preferredToTime}
                                    errorMessage={errors.preferredToTime?.message}
                                />
                            )}
                        />
                    </div>
                </div>
            </BoxWithHeading>

            {showModal && <RequestedCampModal onClose={() => setShowModal(false)} />}
        </div>
    );
};

export default OrganizerForm;
