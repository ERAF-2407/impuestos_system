"use client";
import Cards from "@/app/components/Cards/Cards";
import Noti from "@/app/components/Cards/Noti";
import FooterIn from "@/app/components/Footer/FooterEn";
import React from "react";
import { Toaster } from "sonner";
import { toast } from "sonner";

export default function page() {
  return (
    <>
      <div className="flex justify-end mr-20 ">
        <Cards />
        <Noti />
      </div>
      <button
        className="ml-4 mr-4 cursor-pointer h-10 font-poppins text-lg border-solid border-2 border-slate-400 rounded-3xl active:shadow-none hover:shadow-lg duration-300 transition hover:text-white hover:bg-gradient-to-r from-red-500 to-red-800  p-1"
        onClick={() =>
          toast(
            <div className="p-2 ">
              <p className="text-sm  -mt-4 text-end font-bold ml-20 text-black">
                28 abril 2023, 19:36:15
              </p>
              <p className="text-lg font-bold text-gray-900 text-center">
                Requisitos vencidos
              </p>
              <p className="text-sm text-justify m-2 font-montserrat text-black">
                Su requisito ha caducado, debe cargar un requisito actual.
              </p>
              <p className="text-sm text-center font-bold text-black">
                Cuenta: Padrino
              </p>
              <p className="text-sm text-center font-montserrat text-black">
                Patente: MSM-PIC-2023-000080
              </p>
              <p className="text-sm   text-center font-bold text-black">
                MSM-PIC-2023-000186
              </p>
              <p className="text-sm text-center font-bold text-black">
                MSM-PIC-2023-000196
              </p>
            </div>,
            {
              duration: 500000,
              style: {
                backgroundColor: "#fee2e2",
                color: "#000000",
              },
              className: "custom-toast mt-20 -ml-16 text-base ",
            }
          )
        }
      >
        Requisitos vencidos
      </button>
      <button
        className="cursor-pointer h-10 font-poppins text-lg border-solid border-2 border-slate-400 rounded-3xl active:shadow-none hover:shadow-lg duration-300 transition hover:text-white hover:bg-gradient-to-r from-red-500 to-red-800  p-1"
        onClick={() =>
          toast(
            <div>
              <p className="text-sm  -mt-4 text-end font-bold ml-20 text-black">
                24 abril 2023, 11:07:35
              </p>
              <p className="text-lg text-center font-bold text-gray-900">
                Cambio de requisitos
              </p>
              <p className="text-sm text-justify font-montserrat text-black">
                CESAR PADRINO ha actualizado el expediente de patente
                MSM-PIC2023-000202 del contribuyente padrino
              </p>
              <p className="-mt-2 text-sm text-justify font-montserrat text-black">
                <b className="text-3xl  ">.</b> Registrar los datos del
                documento Requisito prueba,
              </p>
              <p className="text-sm text-justify font-montserrat text-black">
                <b className="text-3xl ">.</b> Registrar los datos del documento
                requisito xy,
              </p>
              <p className="text-sm text-justify font-montserrat text-black">
                <b className="text-3xl ">.</b> Registrar los datos del documento
                Titulo de propiedad,
              </p>
              <p className="text-sm text-justify font-montserrat text-black">
                <b className="text-3xl ">.</b> Registrar los datos del documento
                Bomberos,
              </p>
              <p className="text-sm text-justify font-montserrat text-black">
                <b className="text-3xl ">.</b> Registrar los datos del documento
                PERMISO SANITARIO CE,
              </p>
              <p className="text-sm text-justify font-montserrat text-black">
                <b className="text-3xl ">.</b> Registrar los datos del documento
                Renovación de patente,
              </p>
            </div>,
            {
              duration: 500000,
              style: {
                backgroundColor: "#eef4ea",
                color: "#000000",
              },
              className: "custom-toast mt-20 -ml-16 text-base ",
            }
          )
        }
      >
        Cambio de requisitos
      </button>
      <button
        className="cursor-pointer h-10 font-poppins text-lg border-solid border-2 border-slate-400 rounded-3xl active:shadow-none hover:shadow-lg duration-300 transition hover:text-white hover:bg-gradient-to-r from-red-500 to-red-800  p-1"
        onClick={() =>
          toast.success(
            "Cambio de requisitos",

            {
              description: `24 abril 2023, 11:07:35 Cambio de requisitos CESAR PADRINO ha actualizado el expediente de patente MSM-PIC2023-000202 del contribuyente padrino.
              .Registrar los datos del documento Requisito prueba,
              . Registrar los datos del documento requisito xy,
              . Registrar los datos del documento Titulo de propiedad,
              . Registrar los datos del documento Bomberos,
              . Registrar los datos del documento PERMISO SANITARIO CE,
              . Registrar los datos del documento Renovación de patente,`,
              duration: 500000,
              style: {
                backgroundColor: "#fee2e2",
                color: "#000000",
              },
              className: "custom-toast mt-20 -ml-20 text-base ",
            }
          )
        }
      ></button>
      <FooterIn />
    </>
  );
}
