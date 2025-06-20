import React from "react";

const PopupModal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
            <div className="bg-white pt-3 pb-6 px-6 rounded-lg shadow-lg w-full md:w-[70%] min-h-[50vh]">
                <div className="flex justify-between items-center border-b pb-2 mb-4">
                    <h2 className="text-lg font-semibold">{title}</h2>
                    <button onClick={onClose} className="text-gray-600 hover:text-black">
                        ✖
                    </button>
                </div>
                <div>{children}</div>
            </div>
        </div>
    );
};

export default PopupModal;
