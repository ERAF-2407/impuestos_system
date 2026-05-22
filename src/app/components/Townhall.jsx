import Image from "next/image";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import LoadingOverlay from "@/app/components/Loader";

function Townhall() {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState();
  const [logos, setLogos] = useState([]);

  useEffect(() => {
    if (logos.length == 0) {
      const fetchLogo = async () => {
        const logos = await fetchData(`${url}/website/get/logo`, {});
        if (logos.status) {
          setLogos(logos.data);
        }
      };
      fetchLogo();
    }
  }, [url, logos]);

  useEffect(() => {
    if (!townhall) {
      const fetchTownhall = async () => {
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
  }
  const logoUrl = `data:image/png;base64,${logos.logo}`;

  return (
    <>
      <div className="ml-2 md:ml-0 sm:ml-0">
        <div className="hidden sm:block md:block">
          <div className="flex justify-center items-center pb-1  ">
            {logos.logo && (
              <Image
                src={logoUrl}
                className="object-contain rounded-full p-1 h-14 w-14 sm:h-44 sm:w-44 md:h-72 md:w-72 bg-white -mb-0 "
                width={230}
                height={230}
                alt="impuestosroscioGuiriri"
              />
            )}
          </div>
        </div>
        <div>
          <h1 className="text-base sm:text-xl sm:text-center md:text-2xl font-medium mb-1 ">
            Sistema de Tributos Municipal <br />
            {townhall.name}
          </h1>
        </div>
      </div>
    </>
  );
}

export default Townhall;
