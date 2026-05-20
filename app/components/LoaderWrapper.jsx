"use client";

import { useEffect, useState } from 'react';
import Loader from './Loader';

export default function LoaderWrapper({ children }) {
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    return (
        <>
            {loading && <Loader />}
            <div style={{ display: loading ? 'none' : 'block' }}>
                {children}
            </div>
        </>
    );
}
