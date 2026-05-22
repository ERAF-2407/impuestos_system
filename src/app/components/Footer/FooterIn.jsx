"use client";
import Link from "next/link";
import Image from "next/image";
import "@fortawesome/fontawesome-svg-core/styles.css";
import fetchData from '@/app/components/FetchData'
import { useState, useEffect } from "react";
import LoadingOverlay from "@/app/components/Loader";


export default function FooterIn() {
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const [townhall, setTownhall] = useState([]);
    const [logos, setLogos] = useState([]);


    useEffect(() => {
        if (townhall.length == 0) {            
            const fetchTownhall = async () => {
                const logos = await fetchData(`${url}/website/get/logo`, {});
                if (logos.status) {
                    setLogos(logos.data);
                }

                const result = await fetchData(`${url}/website/get/townhall`, {});
                if (result.status) {
                    setTownhall(result.data);
                }
            };
            fetchTownhall();
        }
    }, [url, townhall]);

    if (!townhall) {
        return (

            <LoadingOverlay />
        )
    } else {

    }
    const secondLogoUrl = `data:image/png;base64,${logos.second_logo}`;

    return (
      <>
        <footer
          id="footer_in"
          className="bg-blue-900  z-20 sm:w-full sm:px-auto lg:px-auto md:flex flex items-center justify-center md:items-center md:justify-center md:p-1  "
        >
          <div className="text-sm text-gray-500 sm:text-center  dark:text-gray-400">
            <div className="text-sm text-gray-500 sm:text-center dark:text-gray-400">
              <div className="flex-shrink-0">
                {logos.logo && (
                  <Image
                    src={secondLogoUrl}
                    className="object-contain rounded-full bg-white h-14 w-14 p-1 sm:items-center justify-center"
                    width={60}
                    height={60}
                    alt="logo"
                  />
                )}
              </div>
            </div>
          </div>
        </footer>
      </>
    );
}
