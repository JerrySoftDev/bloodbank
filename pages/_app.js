// pages/_app.js
import "../styles/globals.css";
import { Toaster, toast } from "react-hot-toast";
import "@fortawesome/fontawesome-free/css/all.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Loader from "../components/atoms/Loader";
import { Open_Sans } from "next/font/google";

const openSans = Open_Sans({
    subsets: ["latin"],
    weights: ["400", "600", "700"],
});

const protectedRoutes = {
    "/dashboard": "true",            // Blood Request user
    "/process-organizer": "false",   // Organizer
};

export default function MyApp({ Component, pageProps }) {
    const [loading, setLoading] = useState(true);
    const [showContent, setShowContent] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const checkAccess = () => {
            const user = localStorage.getItem("userDetails");
            const role = localStorage.getItem("userRoleType"); // "true" or "false"
            const currentPath = router.pathname;
            const requiredRole = protectedRoutes[currentPath];

            if (requiredRole !== undefined) {
                if (!user) {
                    // Not logged in
                    toast.dismiss(); // Remove any existing toast
                    toast.error("You must be logged in to access this page!");
                    router.replace("/");
                    return false;
                }

                if (role !== requiredRole) {
                    router.replace("/404");
                    return false;
                }
            }

            return true;
        };

        const handleRouteChangeComplete = () => {
            const allowed = checkAccess();
            setShowContent(allowed);
            setLoading(false);
        };

        handleRouteChangeComplete(); // Initial load

        router.events.on("routeChangeComplete", handleRouteChangeComplete);
        return () => {
            router.events.off("routeChangeComplete", handleRouteChangeComplete);
        };
    }, [router.pathname]);

    return (
        <main className={openSans.className}>
            <Toaster position="top-center" />
            {loading ? <Loader /> : showContent && <Component {...pageProps} />}
        </main>
    );
}
