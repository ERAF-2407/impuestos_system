"use client";
import Image from "next/image";
import FooterHidden from "../Footer/FooterHidden";
import { useState, useEffect } from "react";
import fetchData from "../FetchData";
import SocialNetworks from "./SocialNetworks";
import LoadingOverlay from "../Loader";

export default function ContactUs() {

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState<any>([]);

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

  return (
    <>
      <div className="bg-white px-8 pt-20  sm:-pt-44  flex flex-col items-center overflow-hidden">
        <div
          className="flex-shrink-0 order-1 relative w-screen  h-[135vh] sm:h-[120vh] md:h-[100vh] lg:h-[110vh]  xl:h-[110vh]  2xl:h-[130vh]"
          // style={{
          //   position: "relative",
          //   width: "100vw",
          //   height: "101vh",
          //   overflow: "hidden",
          // }}
          id="contactanos"
        >
          <div className="flex flex-col  w-screen h-[135vh] sm:h-[120vh] md:h-[100vh] lg:h-[110vh]  xl:h-[110vh]  2xl:h-[130vh]  bg-gradient-to-br from-stone-50 to-blue-950 ">
            {/* Título */}
            <div
              className="text-center flex-auto -mb-24 md:mb-12 lg:-mt-2 xl:mt-4      
              2xl:mt-8"
            >
              <h1
                className="text-6xl font-bold text-red-500 
                sm:text-8xl  
                md:text-7xl md:-translate-x-32
                lg:text-9xl lg:translate-x-2
                xl:text-[9rem] xl:-translate-x-28
                transition-transform duration-500 mt-1"
              >
                Güirirí App
              </h1>
            </div>

            {/* Descripción */}
            <div className="flex flex-col items-center text-center px-4 -pt-80 mt-24  sm:mb-10 md:px-16 lg:px-32 space-y-4 transition-transform duration-500 lg:-translate-y-32 xl:translate-y-32  xl:-translate-x-44 md:-translate-x-40 md:-translate-y-28 ">
              <p className="text-blue-950 text-base sm:text-3xl md:text-2xl lg:text-3xl text-justify -mt-1">
                Descarga nuestra App, abre tu cuenta y
              </p>
              <p className="mt-10 text-blue-950 text-base sm:text-3xl md:text-2xl lg:text-3xl text-justify ">
                conoce los beneficios que tenemos para ti.
              </p>
            </div>

            {/* Imagen */}
            <div className="flex justify-center  md:justify-end md:mr-32 lg:mr-80 mt-2 md:-mt-24 lg:-mt-44">
              <Image
                src="/SMART.png"
                className="object-contain sm:mb-10 mb-20"
                width={380}
                height={300}
                alt="Guiriri Mobile"
              />
            </div>

            <div className="flex justify-center md:mb-28 md:flex md:justify-end md:mr-96 -mt-40 mr-20 z-20">
              <div
                style={{ position: "relative", width: "20vw", height: "18vh" }}
              >
                <a
                  href="https://play.google.com/store/search?q=guiriri+cloud&c=apps&hl=es_VE"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <button
                    type="button"
                    className="flex items-center justify-center -ml-5 xs:ml-0 sm:ml-0 hover:scale-110 duration-200 -mt-48 "
                  >
                    <Image
                      src="/QRR.png"
                      className="object-contain rounded-lg md:rounded-3xl sm:rounded-lg w-[920px]  md:w-80 mt-4 mx-24 lg:md-0 md:mx-0 sm:mx-0  md:-ml-14 sm:md:-ml-14"
                      width={500}
                      height={500}
                      alt="Guiriri Mobile"
                    />
                  </button>
                </a>
              </div>
            </div>
            {/* Íconos centrados */}
            {
              townhall?.social_networks && (
                <div className="flex flex-col items-center mt-4 md:-mt-48 sm:mt-2 xl:mb-1">
                  <div className="flex space-x-7 -mt-14 mb-20 sm:mb-32 md:mt-8 md:mb-3  ">
                    <div className="cardss">
                      <SocialNetworks social_networks={townhall.social_networks}/>
                    </div>
                  </div>
                </div>
              )
            }
          </div>
        </div>
      </div>
      <FooterHidden />
    </>
  );
}
