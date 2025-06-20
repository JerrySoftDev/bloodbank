import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";
import OtpInput from "../components/atoms/OtpInput";
const baseURL = process.env.NEXT_PUBLIC_API_BASE;
export default function Login() {
    const [isMobile, setIsMobile] = useState(true); // Default to mobile selection
    const [value, setValue] = useState("");
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [otpGUID, setOtpGUID] = useState('')
    const router = useRouter();
    const [otp, setOtp] = useState(Array(6).fill(""));
    const [roleType, setRoleType] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);

    const handleSelection = (type) => {
        setIsMobile(type === "mobile");
        setValue("");
        setOtp("");
        setIsOtpSent(false);
        setCountdown(0);
    };
    const handleSendOtp = async () => {
        if (!value) {
            toast.error(`Please enter your ${isMobile ? "mobile number" : "email"}.`, { duration: 1000 });
            return;
        }

        const pattern = isMobile
            ? /^[0-9]+$/
            : /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;


        if (!pattern.test(value)) {
            toast.error(`Please enter a valid ${isMobile ? "mobile number" : "email"}.`, { duration: 1000 });
            return;
        }
        setIsSending(true);
        try {
            const res = await fetch(`${baseURL}/BloodBank/SentOTP`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    isMobileNo: isMobile,
                    userId: value,
                    roleType: roleType
                })
            });
            if (!res.ok) {
                throw new Error(`API error: ${res.status} ${res.statusText}`);
            }

            const data = await res.json();
            if (data.success) {
                setOtpGUID(data?.value)
                toast.success(data.resultMessage || "OTP sent successfully!");
                setIsOtpSent(true);
                setCountdown(120);

                const timer = setInterval(() => {
                    setCountdown((prev) => {
                        if (prev <= 1) {
                            clearInterval(timer);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);
            } else {
                toast.error(data.resultMessage || "Failed to send OTP", { duration: 1000 });
            }
        } catch (error) {
            toast.error("Something went wrong while sending OTP.", { duration: 1000 });
        } finally {
            setIsSending(false);
        }
    };

    const handleSubmit = async () => {
        const otpString = otp.join("");
        if (!otpString || otpString.length !== 6) {
            toast.error("Please enter a valid 6-digit OTP.", { duration: 1000 });
            return;
        }
        setIsVerifying(true);
        try {
            const res = await fetch(`${baseURL}/BloodBank/OtpVerify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: value,
                    otp: otpString,
                    guid: otpGUID,
                    isMobileNo: isMobile,
                    roleType: roleType
                })
            });
            if (!res.ok) {
                throw new Error(`API error: ${res.status} ${res.statusText}`);
            }
            const parsedData = await res.json();

            if (parsedData.success) {
                const actualValue = JSON.parse(parsedData.value); // gives array of user data
                const user = actualValue[0];

                localStorage.setItem("userDetails", JSON.stringify(user));
                localStorage.setItem("userRoleType", JSON.stringify(roleType))
                // sessionStorage.setItem("user", JSON.stringify({
                //     userId: user.EmailID || user.MobileNO,
                //     role: roleType, // or set dynamically if your backend returns role
                // }));

                toast.success(parsedData.resultMessage || "Login successful!");

                if (roleType) {
                    router.push("/dashboard");
                } else {
                    router.push("/process-organizer");
                }

            } else {
                toast.error(parsedData.resultMessage || "Invalid OTP.");
            }
        } catch (err) {
            console.error("OTP Verify Error:", err);
            toast.error("Something went wrong during OTP verification.");
        } finally {
            setIsVerifying(false); // Stop loading
        }
    };

    useEffect(() => {
        if (value.trim() === "") {
            setIsOtpSent(false);
            setCountdown(0);
            setOtp(Array(6).fill(""));
        }
    }, [value]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <svg viewBox="0 0 500 150" preserveAspectRatio="none" className="min-h-screen">
                <defs>
                    <linearGradient id="myGradient" gradientTransform="rotate(90)">
                        <stop offset="5%" stopColor="#004c44" />
                        <stop offset="95%" stopColor="#4DA59B" />
                    </linearGradient>
                </defs>
                <path
                    d="M208.09,0.00 C152.70,67.10 262.02,75.98 200.80,150.00 L0.00,150.00 L0.00,0.00 Z"
                    fill="url(#myGradient)"
                />
            </svg>
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md absolute">
                <h1 className="text-3xl pb-8 font-bold mb-4">Login</h1>
                {/* Role Selection */}
                <div className="mb-4 flex items-start gap-3">
                    <label
                        className={`flex items-center space-x-2 mb-2 px-3 text-[13px] rounded-md py-2 border-2 transition-all duration-300 ease-in-out transform hover:-translate-y-1 cursor-pointer
            ${roleType ? "bg-sky-100 border-blue-400 shadow-md scale-105" : "bg-white border-gray-300"}`}
                    >
                        <input
                            type="radio"
                            name="roleType"
                            value="blood-request"
                            checked={roleType}
                            onChange={() => {
                                setRoleType(true);
                                setValue("");
                                setOtp(Array(6).fill(""));
                                setIsOtpSent(false);
                                setCountdown(0);
                            }}

                            className="h-4 w-4 text-blue-500"
                        />
                        <span>Blood Request</span>
                    </label>

                    <label
                        className={`flex items-center space-x-2 mb-2 px-3 text-[13px] rounded-md py-2 border-2 transition-all duration-300 ease-in-out transform hover:-translate-y-1 cursor-pointer
            ${!roleType ? "bg-sky-100 border-blue-400 shadow-md scale-105" : "bg-white border-gray-300"}`}
                    >
                        <input
                            type="radio"
                            name="roleType"
                            value="organizer"
                            checked={!roleType}
                            onChange={() => {
                                setRoleType(false);
                                setValue("");
                                setOtp(Array(6).fill(""));
                                setIsOtpSent(false);
                                setCountdown(0);
                            }}

                            className="h-4 w-4 text-blue-500"
                        />
                        <span>Organizer</span>
                    </label>
                </div>


                {/* Radio Button Group */}
                <div className="mb-4 flex items-start gap-3 text-[14px]">
                    <label className="flex items-center space-x-2 mb-2 cursor-pointer">
                        <input
                            type="radio"
                            name="loginType"
                            value="mobile"
                            checked={isMobile}
                            onChange={() => handleSelection("mobile")}
                            className="h-4 w-4 text-blue-500 cursor-pointer"
                        />
                        <span>Mobile</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                            type="radio"
                            name="loginType"
                            value="email"
                            checked={!isMobile}
                            onChange={() => handleSelection("email")}
                            className="h-4 w-4 text-blue-500 cursor-pointer"
                        />
                        <span>Email</span>
                    </label>
                </div>
                <div className="flex flex-col">
                    <Input
                        type={isMobile ? "tel" : "email"}
                        placeholder={`Enter your ${isMobile ? "mobile number" : "email"}`}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        maxLength={isMobile ? 10 : undefined}
                        minLength={isMobile ? 10 : undefined}
                        pattern={isMobile ? "[0-9]{3}-[0-9]{2}-[0-9]{3}" : undefined}
                        className="rounded-full py-3 shadow-md border-none px-6"
                        onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                    />

                    {isOtpSent ? (
                        <>
                            {/* <Button
                                label={countdown > 0 ? `Resend OTP in ${countdown}s` : "Resend OTP"}
                                onClick={handleSendOtp}
                                variant={countdown > 0 ? "" : "primary"}
                                isDisabled={countdown > 0}
                                className="rounded-full mb-2 mt-1 text-xs px-1 float-right self-end"
                                size="small"
                            /> */}
                            <Button
                                label={
                                    isSending
                                    ? "Loading..."
                                    : countdown > 0
                                    ? `Resend OTP in ${countdown}s`
                                    : "Resend OTP"
                                }
                                onClick={!isSending ? handleSendOtp : null}
                                variant={countdown > 0 || isSending ? "" : "primary"}
                                isDisabled={countdown > 0 || isSending}
                                className="rounded-full mb-2 mt-1 text-xs px-1 float-right self-end"
                                size="small"
                            />

                            <OtpInput otp={otp} setOtp={setOtp} onEnter={handleSubmit} />
                        </>
                    ) : (
                        // <Button
                        //     label="Send OTP"
                        //     onClick={handleSendOtp}
                        //     variant="primary"
                        //     className="rounded-full w-auto py-2 mt-8"
                            // />
                            <Button
                                label={isSending ? "Loading..." : "Send OTP"}
                                onClick={!isSending ? handleSendOtp : null}
                                variant="primary"
                                className="rounded-full w-auto py-2 mt-8"
                                isDisabled={isSending}
                            />
                    )}

                    {isOtpSent && (
                        // <Button
                        //     label="Login"
                        //     onClick={handleSubmit}
                        //     variant="primary"
                        //     className="mt-8 rounded-full w-full py-2.5"
                        // />
                        <Button
                            label={isVerifying ? "Logging in..." : "Login"}
                            onClick={!isVerifying ? handleSubmit : null}
                            variant="primary"
                            isDisabled={isVerifying}
                            className="mt-8 rounded-full w-full py-2.5"
                        />

                    )}
                </div>
            </div>
        </div>
    );
}
