"use client";

// import FooterEn from "@/app/components/Footer/FooterEn";
import Image from "next/image";
import { useEffect, useState } from "react";
import fetchData from "./FetchData";
import LoadingOverlay from "./Loader";
import Townhall from "./Townhall";

type Townhall = {
  name: string;
  address: string;
  country: string;
  city: string;
  state: string;
};

function SystemDisabled() {
  const [townhall, setTownhall] = useState<Townhall>();
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;

  useEffect(() => {
    const fetchTownhall = async () => {
      const result = await fetchData(`${url}/website/get/townhall`, {});
      if (result.status) {
        setTownhall(result.data);
      }
    };
    fetchTownhall();
  }, [url]);

  if (!townhall) {
    return <LoadingOverlay />;
  }
  return (
    <div className="flex items-center justify-center min-h-full bg-white mt-20">
      <div className="flex flex-col items-center">
        {/* Primer div con el texto */}
        <div className="text-black w-3/6 text-center font-poppins text-base  md:text-xl lg:text-2xl mt-16">
          <div>
            <h1 className="text-2xl font-medium mb-1">
              <b>
                Sistema de Tributos Municipal <br />
                {townhall.name}
              </b>
            </h1>
          </div>
        </div>

        {/* Div que contiene la imagen */}
        <div className="flex justify-center mt-8">
          <Image
            src="/mantenimiento.jpg"
            className="object-contain"
            width={600}
            height={600}
            alt="Guiriri Mobile"
          />
        </div>

        {/* Segundo div con el texto, colocado debajo de la imagen */}
        <div className="text-black w-3/5 font-poppins text-base text-center md:text-xl lg:text-2xl mt-8 mb-20">
          <p className="">
            <b>
              Estimado contribuyente, este servicio se encuentra suspendido. Lo
              invitamos a ponerse en contacto con la Administración Tributaria
              Municipal.
            </b>
          </p>
        </div>
      </div>
      {/* <FooterEn /> */}
    </div>
  );
}

export default SystemDisabled;
