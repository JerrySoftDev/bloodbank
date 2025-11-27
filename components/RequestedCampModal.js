
import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import Input from "./atoms/Input";
import Label from "./atoms/Label";
import { useRef } from "react";
import moment from "moment";
const baseURL = process.env.NEXT_PUBLIC_API_BASE;

const RequestedCampModal = ({ onClose }) => {
    const hasFetched = useRef(false);
    const [data, setData] = useState([]);
    const [fromDate, setFromDate] = useState(moment().format("DD/MMM/YYYY"));
    const [toDate, setToDate] = useState(moment().format("DD/MMM/YYYY"));
    const [isLoading, setIsLoading] = useState(false);
    const [originalData, setOriginalData] = useState([]);



    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const userDetails = JSON.parse(localStorage.getItem("userDetails") || "{}");
            const locationId = userDetails?.HspLocation || 0;

            const res = await fetch(`${baseURL}/BloodBank/GetOrganizerRequestList`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    HspLocation: locationId || 7,
                    ActualDate: null, // or use toDate, or loop between both if needed
                }),
            });

            const result = await res.json();

            if (result?.success) {
                const parsed = JSON.parse(result.value); // Since value is a JSON string
                setOriginalData(parsed); // raw data
                setData(parsed);
                console.log("logging requests", data);
            } else {
                setData([]);
                toast.error(result?.resultMessage || "No data found.");
            }
        } catch (err) {
            toast.error("Failed to load camp requests.");
        } finally {
            setIsLoading(false); // stop loading
        }
    };

    useEffect(() => {
        if (!hasFetched.current) {
            hasFetched.current = true;
            fetchRequests();
        }
    }, []);

    useEffect(() => {
        if (!originalData.length) return;
        // const from = new Date(fromDate);
        // const to = new Date(toDate);
        const from = moment(fromDate).startOf('day');
        const to = moment(toDate).endOf('day');

        // if (isNaN(from.getTime()) || isNaN(to.getTime())) {
        //     return;
        // }

        const filtered = originalData.filter((item) => {
           const campDate = moment(item.FromDate);
            // const campDate = new Date(item.FromDate);
            return campDate.isSameOrAfter(from) && campDate.isSameOrBefore(to);
            // return campDate >= from && campDate <= to;
        });

        setData(filtered);
    }, [fromDate, toDate, originalData]);




    return (
        <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg p-6 w-[90%] max-w-4xl">
                <div className="flex justify-between mb-4">
                    <h2 className="text-lg font-bold">Requested Camps</h2>
                    <button onClick={onClose}>✖</button>
                </div>
                <div className="flex gap-4 mb-4">
                    <div className="">
                        <Label>From Date </Label>
                        <Input
                            type="date"
                            label="From Date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                        />
                    </div>
                    <div className="">
                        <Label>To Date </Label>
                        <Input
                            type="date"
                            label="From Date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                        />
                    </div>
                </div>
                <div className="max-h-52 overflow-y-auto">
                    <table className="w-full border text-[13px]">
                        <thead className="bg-[#4DA59B] text-white text-left sticky top-0 z-1">
                            <tr>
                                <th className="border px-2 py-2">Sr. No</th>
                                <th className="border px-2 py-2">Camp Request Date</th>
                                <th className="border px-2 py-2">Organizer Name</th>
                                <th className="border px-2 py-2">Requested Date</th>
                                <th className="border px-2 py-2">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i}>
                                        <td colSpan={5} className="animate-pulse px-2 py-2 text-center text-gray-400">Loading...</td>
                                    </tr>
                                ))
                            ) : data?.length > 0 ? (
                                data?.map((item, index) => (
                                    <tr key={index}>
                                        <td className="border px-2 py-1">{index + 1}</td>
                                        <td className="border px-2 py-1"> {moment(item.ToDate).format("DD/MMM/YYYY")}</td>
                                        <td className="border px-2 py-1">{item.OrganizerName}</td>
                                        <td className="border px-2 py-1">{moment(item.FromDate).format('DD/MMM/YYYY')}</td>
                                        <td className="border px-2 py-1">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${item.RequestStatus === 0 ? 'bg-yellow-200 text-yellow-700' : item.RequestStatus === 1 ? 'bg-green-200 text-green-700': item.RequestStatus === 2 ? 'bg-red-200 text-red-700': 'bg-orange-200 text-orange-700'}`}>
                                                {item.RequestStatus === 0 ? 'Pending' :item.RequestStatus === 1 ? 'Approved' : item.RequestStatus >= 2 ? 'Cancelled' : "Couldn't Fetch"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="text-center py-4 text-gray-700">-- No data found --</td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RequestedCampModal;
