"use client";

import {
  faCar,
  faCreditCard,
  faFileSignature,
  faLandmark,
  faPaste,
  faStreetView,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React from "react";

export default function Cards() {
  return (
    <>
      <div className="container mx-auto px-20 py-10 mt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
          {/* <!-- Columna Izquierda --> */}
          <div className="space-y-14 ">
            {/* <!-- Tarjeta 1 --> */}
            <div className=" w-full max-w-96 mx-auto slate-100 text-slate-500 rounded-3xl overflow-hidden shadow-2xl  border-gray-200 border-4 transform duration-200 hover:scale-105">
              <div className="p-10 text-center ">
                <h2 className="text-slate-500 font-montserrat text-xl mb-2  ">
                  <b>Pendiente por pagar</b>
                  <div className="flex items-center ml-12  mx-auto">
                    <FontAwesomeIcon
                      icon={faCreditCard}
                      className="mr-2" // Ajusta el margen derecho para dar espacio entre el ícono y el texto
                    />
                    <b>Bs. 1.460,00</b>
                  </div>
                </h2>
              </div>
            </div>
            {/* <!-- Tarjeta 2 --> */}
            <div className="w-full max-w-96  mx-auto slate-100 text-slate-500 rounded-3xl overflow-hidden shadow-2xl  border-gray-200 border-4 transform duration-200 hover:scale-105">
              <div className="p-10 text-center">
                <h2 className="text-slate-500 font-montserrat text-xl mb-2">
                  <b>Declaraciones Pendientes</b>
                  <div className="flex items-center ml-24 mx-auto ">
                    <FontAwesomeIcon icon={faStreetView} className="mr-2" />
                    <b>5</b>
                  </div>
                </h2>
              </div>
            </div>
            {/* <!-- Tarjeta 3 --> */}
            <div className="w-full max-w-96  mx-auto slate-100 text-slate-500 rounded-3xl overflow-hidden shadow-2xl border-gray-200 border-4 transform duration-200 hover:scale-105">
              <div className="p-10 text-center">
                <h2 className="text-slate-500 font-montserrat text-xl mb-2">
                  <b>Vehículos Registrados</b>
                  <div className="flex items-center ml-24 mx-auto ">
                    <FontAwesomeIcon icon={faCar} className="mr-2" />
                    <b>2</b>
                  </div>
                </h2>
              </div>
            </div>
          </div>
          {/* <!-- Columna Derecha --> */}
          <div className="space-y-14">
            {/* <!-- Tarjeta 4 --> */}
            <div className="w-full max-w-96  mx-auto slate-100 text-slate-500 rounded-3xl overflow-hidden shadow-2xl  border-gray-200 border-4 transform duration-200 hover:scale-105">
              <div className="p-10 text-center">
                <h2 className="text-slate-500 font-montserrat text-xl mb-2">
                  <b> Licencias Registrados</b>
                  <div className="flex items-center ml-28 mx-auto ">
                    <FontAwesomeIcon icon={faFileSignature} className=" mr-2" />
                    <b>1</b>
                  </div>
                </h2>
              </div>
            </div>
            {/* <!-- Tarjeta 5 --> */}
            <div className="w-full max-w-96  mx-auto slate-100 text-slate-500 rounded-3xl overflow-hidden shadow-2xl  border-gray-200 border-4 transform duration-200 hover:scale-105">
              <div className="p-10 text-center">
                <h2 className="text-slate-500 font-montserrat text-xl mb-2">
                  <b>Inmuebles Registrados</b>
                  <div className="flex items-center ml-28 mx-auto ">
                    <FontAwesomeIcon icon={faLandmark} className="mr-2" />
                    <b>3</b>
                  </div>
                </h2>
              </div>
            </div>
            {/* <!-- Tarjeta 6 --> */}
            <div className="w-full max-w-96  mx-auto slate-100 text-slate-500 rounded-3xl overflow-hidden shadow-2xl  border-gray-200 border-4 transform duration-200 hover:scale-105">
              <div className="p-10 text-center ">
                <h2 className="text-slate-500 font-montserrat text-xl mb-2">
                  <b>Trámites Tributarios</b>
                  <div className="flex items-center ml-28 mx-auto ">
                    <FontAwesomeIcon icon={faPaste} className=" mr-2" />
                    <b>2</b>
                  </div>
                </h2>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
