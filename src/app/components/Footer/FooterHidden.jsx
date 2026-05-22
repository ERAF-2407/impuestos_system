"use client";
import Link from "next/link";
import Image from "next/image";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { faLocationDot } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import LoadingOverlay from "@/app/components/Loader";

export default function FooterHidden() {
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
    return <LoadingOverlay />;
  } else {
  }
  const logoUrl = `data:image/png;base64,${logos.logo}`;
  const secondLogoUrl = `data:image/png;base64,${logos.second_logo}`;

  return (
    <>
      <footer
        id="footer_hidden"
        className="bg-blue-900 z-20 w-full px-4 py-2 flex items-center justify-between"
      >
        {/* Logo izquierdo */}
        <div className="flex-shrink-0">
          {logos.logo && (
            <Image
              src={logoUrl}
              className="object-contain rounded-full bg-white h-14 w-14 p-1 xl:-mb-0 xl:ml-48"
              width={60}
              height={60}
              alt="impuestosroscioGuiriri"
            />
          )}
        </div>

        {/* Información de dirección (centrada) */}
        <ul className="flex flex-col items-center text-sm font-medium text-white-fff">
          <FontAwesomeIcon icon={faLocationDot} size={"2x"} className="pr-2" />
          <li>
            <div className="block text-xs sm:text-xs md:text-xs lg:text-base xl:text-xl text-white-fff text-center">
              <div className="flex flex-col items-center justify-center">
                <p>{townhall.address}</p>
                <p>
                  {townhall.city}, {townhall.state}, {townhall.country}
                </p>
              </div>
            </div>
          </li>
        </ul>

        {/* Logo derecho */}
        <div className="flex-shrink-0">
          {logos.logo && (
            <Image
              src={secondLogoUrl}
              className="object-contain rounded-full bg-white h-14 w-14 p-1 xl:justify-end xl:-mb-0 xl:mr-48 "
              width={60}
              height={60}
              alt="logo"
            />
          )}
        </div>
      </footer>
      {/* <footer
        id="footer_hidden"
        className="bg-blue-900 z-20 sm:w-full sm:px-auto lg:px-auto md:flex md:items-center md:justify-between md:p-1  "
      >
        <div className="text-sm text-gray-500 sm:text-center dark:text-gray-400">
          <div className="flex-shrink-0">
            {logos.logo && (
              <Image
                src={logoUrl}
                className="object-contain rounded-full bg-white h-14 w-14 p-1 -mb-0 ml-48"
                width={60}
                height={60}
                alt="impuestosroscioGuiriri"
              />
            )}
          </div>
        </div>

        <ul className="flex flex-wrap items-center mt-0 text-sm font-medium text-white-fff  sm:mt-0 ">
          <FontAwesomeIcon
            icon={faLocationDot}
            size={"2x"}
            className="pr-2 mt-5"
          />
          <li>
            <div className="block text-xs sm:text-xs md:text-xs lg:text-base xl:text-xl text-white-fff sm:text-center ">
              <div className="flex flex-col  -mb-0 mt-1  items-center justify-center">
                <p>{townhall.address}</p>
                <p>
                  {townhall.city}, {townhall.state}, {townhall.country}
                </p>
              </div>
            </div>
          </li>
        </ul>
        <div className="text-sm text-gray-500 sm:text-center dark:text-gray-400">
          <div className="text-sm text-gray-500 sm:text-center dark:text-gray-400">
            <div className="flex-shrink-0">
              {logos.logo && (
                <Image
                  src={secondLogoUrl}
                  className="object-contain rounded-full bg-white h-14 w-14 p-1 justify-end -mb-0 mr-48 "
                  width={60}
                  height={60}
                  alt="logo"
                />
              )}
            </div>
          </div>
        </div>
      </footer> */}
    </>
  );
}
