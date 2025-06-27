import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import toast from "react-hot-toast";

const Header = ({ title, userName, userAddress, onLogout, pathname, activeTab }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [currentTitle, setCurrentTitle] = useState(title);
    const [userRole, setUserRole] = useState(null);
    const router = useRouter();


    const closeMenu = () => setIsMenuOpen(false);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const role = sessionStorage.getItem("userRole"); // Retrieve role from sessionStorage
            setUserRole(role);
        }
    }, []);

    const handleNavigation = (path) => {
        router.push(path);
        closeMenu();
    };

    // Update title dynamically
    useEffect(() => {
        if (router.pathname === "/dashboard") {
            setCurrentTitle("Blood Return Screen");
        } else if (router.pathname === "/process-organizer") {
            setCurrentTitle("Process Organizer");
        } else if (router.pathname === "/blood-return-screen") {
            setCurrentTitle("Patient Records");
        }
    }, [router.pathname]);



    return (
        <header className="bg-[#4DA59B] flex items-center w-full justify-between text-white py-1 px-6 relative min-h-12">
            <div className="flex justify-between items-center w-full">
                {/* Hamburger Icon */}
                {/* <button
                    // onClick={toggleMenu}
                    className="focus:outline-none"
                    aria-label="Open Menu"
                >
                    <div className="space-y-1">
                        <span className="block w-6 h-0.5 bg-white"></span>
                        <span className="block w-6 h-0.5 bg-white"></span>
                        <span className="block w-6 h-0.5 bg-white"></span>
                    </div>
                </button> */}

                {/* Title */}
                <div className="hidden md:block font-bold text-lg">{activeTab || currentTitle}</div>

                {/* User Info */}
                <div className="flex gap-5 items-center text-right">
                    {<div className="bg-white text-gray-900 px-2 py-1 rounded">
                        <div className="text-[12px] text-left">
                            <span className="text-[#4DA59B] font-semibold">Welcome:</span> {userName}
                        </div>
                        <div className="text-xs">{userAddress}</div>
                    </div>}
                    <i title="Logout"
                        className="fa-solid text-2xl fa-right-to-bracket cursor-pointer"
                        onClick={onLogout}
                    ></i>
                </div>
            </div>

            {/* Slide-In Menu */}
            <nav
                className={`fixed top-0 left-0 h-full bg-white shadow-lg transform transition-transform ${isMenuOpen ? "translate-x-0" : "-translate-x-full"
                    } w-64 z-50`}
                aria-label="Main menu"
            >
                <div className="flex justify-between items-center p-4 border-b">
                    <h2 className="text-lg font-bold text-[#4DA59B]">Menu</h2>
                    <button
                        onClick={closeMenu}
                        className="text-[#4DA59B] focus:outline-none"
                        aria-label="Close Menu"
                    >
                        ✕
                    </button>
                </div>
                {/* <ul className="p-4 space-y-4">
                    {userRole === 1 && (
                        <li
                            className="text-gray-900 hover:text-[#4DA59B] cursor-pointer"
                            onClick={() => handleNavigation("/dashboard")}
                        >
                            Blood Return Screen
                        </li>
                    )}
                    {userRole === 2 && (
                        <li
                            className="text-gray-900 hover:text-[#4DA59B] cursor-pointer"
                            onClick={() => handleNavigation("/process-organizer")}
                        >
                            Process Organizer
                        </li>
                    )}
                    <li
                        className="text-gray-900 hover:text-[#4DA59B] cursor-pointer"
                        onClick={() => handleNavigation("/blood-return-screen")}
                    >
                        Patient Records
                    </li>
                </ul> */}
            </nav>

            {/* Overlay */}
            {isMenuOpen && (
                <div
                    className="fixed top-0 left-0 w-full h-full bg-black opacity-50 z-40"
                    onClick={closeMenu}
                ></div>
            )}
        </header>
    );
};

export default Header;
