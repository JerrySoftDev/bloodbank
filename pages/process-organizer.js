import { useEffect, useLayoutEffect, useState } from "react";
import Header from "../components/Header";
import OrganizerForm from "../components/OrganizerForm";
import toast from "react-hot-toast";
import { useRouter } from "next/router";

export default function ProcessOrganizerPage() {
    const router = useRouter();
    const [headerDetails, setHeaderDetails] = useState({})
    const { pathname } = router;
    const [isAuthorized, setIsAuthorized] = useState(false);


    const handleLogout = () => {
        sessionStorage.clear();
        localStorage.removeItem("dropdownFetched")
        localStorage.removeItem("userDetails"); // ✅ only removes login info
        toast.success("You have been logged out.");
        router.push("/login");
    };

    const handleReload = () => {
        window.location.reload();
    };

    useEffect(() => {
        if (pathname === '/process-organizer') {
            const userDataString = localStorage.getItem("userDetails");

            if (userDataString) {
                try {
                    const userData = JSON.parse(userDataString);

                    if (userData.OrganizerName) {
                        setHeaderDetails({
                            name: userData.OrganizerName,
                        });
                    }
                    else {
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


    useLayoutEffect(() => {
        const role = localStorage.getItem("userRoleType");
        if (role === "false") {
            setIsAuthorized(true); // organizer allowed
        } else {
            router.replace("/404"); // blood-request not allowed
        }
    }, []);

    if (!isAuthorized) return null;


    return (
        <div className="min-h-screen">
            {<Header
                title="Process Organizer Request"
                userName={headerDetails?.name || "Private Hospital"}
                userAddress={headerDetails?.address || '--'}
                onLogout={handleLogout}
                handleReload={handleReload}
                pathname={pathname}

            />}
            <div className="p-6">
                <OrganizerForm />
            </div>
        </div>
    );
}
