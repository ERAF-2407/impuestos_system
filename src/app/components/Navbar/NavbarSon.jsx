"use client";
import React from "react";
import Image from "next/image";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import LoadingOverlay from "@/app/components/Loader";
import Carga from "../Carga";

const NavbarSon = () => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState([]);
  const [isLoading, setIsLoading] = useState(false);



  useEffect(() => {
    const fetchTownhall = async () => {
      setIsLoading(true); // Mostrar el componente de carga

      const result = await fetchData(`${url}/website/get/ucd`, {});
     if (result.status) {
       setTownhall(result.data); // Solo actualizas si hay datos
     }

      setIsLoading(false); // Ocultar el componente de carga
    };

    if (townhall.length === 0) {
      fetchTownhall();
    }
  }, [url, townhall]);

  if (!townhall) {
    return <LoadingOverlay />;
  }

  return (
    <>
      {isLoading && <Carga />}

      <nav className="bg-red-500 justify-items-end flex-wrap top-16 z-10 w-full sticky ">
        <div
          className="absolute right-0 top-0  origin-top-right rounded-b  bg-red-500  px-2 shadow-lg ring-1 ring-white-fff ring-opacity-5 focus:outline-none"
          role="menu"
          aria-orientation="horizontal"
          aria-labelledby="user-menu-button"
          tabIndex="0"
        >
          <div className="flex">
            <Image
              src="/Logo.png"
              className="-ml-2 size-10 "
              width={70}
              height={70}
              alt="Logo de guiriri"
            />
            <div className="flex items-center p-2 text-white-fff">
              U.C.D. - {townhall.ucd_name} - {townhall.ucd_date}
            </div>
            <div className="flex items-center p-2 text-white-fff">
              Bs. {townhall.ucd_rate}
            </div>
          </div>
        </div>
      </nav>
    </>
  );
};

export default NavbarSon;
