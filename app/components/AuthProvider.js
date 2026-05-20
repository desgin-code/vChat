"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";

export default function AuthProvider({ children }) {
    const router = useRouter();
    const pathname = usePathname();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        const pendingLogin = Cookies.get("pendingLogin");

        const publicRoutes = ["/login"];

        if (!token && !publicRoutes.includes(pathname) && pathname !== "/otp") {
            router.replace("/login");
        }

        if (pathname === "/otp" && !pendingLogin) {
            router.replace("/login");
        }

        if (token && pathname === "/login") {
            router.replace("/chat");
        }

        setLoading(false);
    }, [pathname]);

    if (loading) return null;

    return children;
}