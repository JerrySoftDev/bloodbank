import React, { useRef } from "react";

const OtpInput = ({ otp, setOtp, length = 6, onEnter }) => {
  const inputs = useRef([]);

  const handleChange = (e, index) => {
    const value = e.target.value;
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < length - 1) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1].focus();
    } else if (e.key === "Enter") {
      onEnter();
    }
  };

  return (
    <div className="flex gap-2 justify-center mt-2">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => (inputs.current[i] = el)}
          type="text"
          maxLength={1}
          value={otp[i] || ""}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          // className="w-10 h-10 text-center border rounded-md outline-none text-lg focus:ring-2 ring-blue-500"
          className="w-full h-12 px-4 focus:ring-2 focus:ring-blue-500 text-[15px] rounded-xl text-center border font-semibold py-3 shadow-md border-none"
        />
      ))}
    </div>
  );
};

export default OtpInput;
