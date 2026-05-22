"use client";

import React from "react";

export default function Noti() {
  return (
    <>
      <div className=" mx-auto -ml-52 mt-8">
        <div className="w-72 h-auto  bg-red-100 rounded-lg flex flex-col items-center justify-center p-2 px-7 space-y-0 relative overflow-hidden shadow-md ml-20 my-5">
          <p className="text-sm text-justify font-bold ml-20 text-black">
            28 abril 2023, 19:36:15
          </p>
          <p className="text-lg font-bold text-gray-900">Requisitos vencidos</p>
          <p className="text-sm text-justify font-montserrat text-black">
            Su requisito ha caducado, debe cargar un requisito actual.
          </p>
          <p className="text-sm text-justify font-montserrat text-black">
            Cuenta: Padrino
          </p>
          <p className="text-sm text-justify font-montserrat text-black">
            Patente: MSM-PIC-2023-000080
          </p>
          <p className="text-sm   text-justify font-bold text-black">
            MSM-PIC-2023-000186
          </p>
          <p className="text-sm text-justify font-bold text-black">
            MSM-PIC-2023-000196
          </p>
        </div>

        <div className="w-72 h-auto bg-stone-101 rounded-lg flex flex-col items-center justify-center p-2 px-7 -space-y-0 relative overflow-hidden shadow-md ml-20 my-5">
          <p className="text-sm text-justify font-montserrat text-black">
            24 abril 2023, 11:07:35
          </p>
          <p className="text-lg font-bold text-gray-900">
            Cambio de requisitos
          </p>
          <p className="text-sm text-justify font-montserrat text-black">
            CESAR PADRINO ha actualizado el expediente de patente
            MSM-PIC2023-000202 del contribuyente padrino
          </p>
          <p className="-mt-10 text-sm text-justify font-montserrat text-black">
            <b className="text-2xl  ">.</b> Registrar los datos del documento
            Requisito prueba,
          </p>
          <p className="text-sm text-justify font-montserrat text-black">
            <b className="text-2xl ">.</b> Registrar los datos del documento
            requisito xy,
          </p>
          <p className="text-sm text-justify font-montserrat text-black">
            <b className="text-2xl ">.</b> Registrar los datos del documento
            Titulo de propiedad,
          </p>
          <p className="text-sm text-justify font-montserrat text-black">
            <b className="text-2xl ">.</b> Registrar los datos del documento
            Bomberos,
          </p>
          <p className="text-sm text-justify font-montserrat text-black">
            <b className="text-2xl ">.</b> Registrar los datos del documento
            PERMISO SANITARIO CE,
          </p>
          <p className="text-sm text-justify font-montserrat text-black">
            <b className="text-2xl ">.</b> Registrar los datos del documento
            Renovación de patente,
          </p>
        </div>
      </div>
    </>
  );
}
