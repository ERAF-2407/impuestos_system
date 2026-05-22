"use client";

import { faArrowDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Image from "next/image";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import LoadingOverlay from "@/app/components/Loader";

const Header = () => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState([]);
  const [background, setBackground] = useState([]);

  useEffect(() => {
    if (background.length == 0) {
      const fetchBackground = async () => {
        const background = await fetchData(`${url}/website/get/background`, {});
        if (background.status) {
          setBackground(background.data);
        }
      };
      fetchBackground();
    }
  }, [url, background]);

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

  if (!townhall) {
    return <LoadingOverlay />;
  }
  if (!background) {
    return <LoadingOverlay />;
  }

  const backgroundImg = `data:image/png;base64,${background.background_image}`;

  return (
    <>
      <header className="overflow-hidden" id="inicio">
        <section className="flex-shrink-0 order-1 relative w-screen h-[38vh] md:h-[60vh] lg:h-[110vh] ">
          <div className="flex items-center space-x-3   rtl:space-x-reverse">
            {background && (
              <Image
                src={backgroundImg}
                // className="object-cover z-[-20] w-full h-auto sm:w-1/2 sm:h-auto md:w-1/2 md:h-auto"
                className="object-cover bg-cover bg-center h-full w-full  min-h-[250px]"
                width={300}
                height={300} // Proporcional al ancho
                alt="Fondo alcaldía"
              />
            )}
          </div>
        </section>
        <div
          style={{
            position: "absolute",
            top: "80px",
            left: "1px",
            display: "flex",
            justifyContent: "space-between",
            padding: "4rem",
          }}
        >
          <div className="max-w-sm p-2 max bg-white-fff bg-opacity-65 border opacity-2 border-slate-300 rounded-lg shadow dark:slate-300 dark:slate-300 ">
            <div>
              <h5 className="mb-4 text-2xl font-montserrat tracking-tight text-black dark:text-black text-center">
                <b>{townhall.name}</b>
              </h5>
            </div>
            <button className="cssbuttons-io-button mx-auto bg-red-500">
              Ver Más
              <a
                href="#ver-mas"
                className="icon inline-flex items-center px-2 py-1  text-sm font-montserrat  ml-32 text-center"
              >
                <FontAwesomeIcon icon={faArrowDown} />
              </a>
            </button>
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
