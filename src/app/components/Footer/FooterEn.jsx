"use client";
import fetchData from '@/app/components/FetchData'

import { useState, useEffect } from "react";

export default function FooterIn() {
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const [townhall, setTownhall] = useState([]);

    useEffect(() => {
        if (townhall.length == 0) {            
            const fetchTownhall = async () => {
                const result = await fetchData(`${url}/website/get/townhall`, {});
                if (result.status) {
                    setTownhall(result.data);
                }
            };
            fetchTownhall();
        }
    }, [url, townhall]);

  
    return (
      <>
        <footer
          id="footer_in"
          className="bg-zinc-200 dark:bg-zinc-200 z-20 w-full px-4 py-2
             md:flex md:items-center md:justify-center md:p-1"
        >
          <div
            className="text-sm text-blue-900 dark:text-blue-900 text-center
                 md:text-left"
          >
            <p>{townhall.name}</p>
          </div>
        </footer>
      </>
    );
}


