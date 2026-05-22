"use client";

import React, { ChangeEvent, useState } from "react";
import Carga from "../Carga";

interface ModalRecordEconomicActivityProps {
  isVisible: boolean;
  onClose: () => void;
  onAddReasonCancel: (func: any) => void;
}

const ModalRecordEconomicActivity: React.FC<
  ModalRecordEconomicActivityProps
> = ({ isVisible, onClose, onAddReasonCancel }) => {
  const [reasonCancelError, setReasonCancelError] = useState("");
  const [reasonCancel, setReasonCancel] = useState("");

  if (!isVisible) {
    return null;
  }

  const handleReasonCancel = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const valor = event.target.value;
    setReasonCancel(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setReasonCancelError("");
    }
  };

  const handleAddReasonCancel = () => {
    if (!reasonCancel.trim()) {
      setReasonCancelError("Debe redactar una exposición de motivos.");
      return; // Evita que el usuario avance si hay errores
    }
    setReasonCancelError("");
    onAddReasonCancel(reasonCancel);
    onClose();
  };

  return (
    <>
      <div
        className="flex justify-center items-center h-screen fixed top-0 left-0 w-full bg-gray-100 bg-opacity-30 backdrop-blur-sm z-[1000] px-4 py-8"
      >
        <div className="modal rounded-4xl ">
          <div
            id="modal_declaration"
            className="max-w-lg  px-2 sm:px-10 md:px-5 py-4 bg-opacity-60 border rounded-xl shadow-2xl text-center dark:border-bg-gray-700 relative"
          >
            <button
              className="absolute top-0 right-0 m-2 bg-transparent text-blue-900 font-bold py-1 px-3 round-modals focus:outline-none hover:bg-red-700 hover:text-white-fff"
              onClick={onClose}
            >
              X
            </button>
            <h5 className="mt-2 mb-2 md:text-2xl sm:text-xl text-sm font-bold text-center tracking-tight dark:text-blue-900 text-blue-900">
              Cancelar Licencia
            </h5>
            <div className="border-t border-gray-300 mt-2 pt-1 "></div>

            <div className="">
              <label className="dark:text-blue-900  text-blue-900 font-montserrat text-center md:text-2xl sm:text-xl text-sm ">
                Exposición de motivos
              </label>
              <textarea
                className="flex p-2.5 md:text-2xl sm:text-xl text-sm mb-8 mx-auto colorInput bg-opacity-30 bg-stone-400 mt-4 placeholder:text-gray-400 md:w-[29rem] md:h-[20rem]  rounded-sm focus:outline-4 focus:outline-blue-900 font-medium text-blue-900  h-[14rem] w-[19rem] resize-none"
                maxLength={1000}
                onChange={handleReasonCancel}
                placeholder="Redacte aquí su exposición de motivos"
              ></textarea>
              {reasonCancelError && (
                <p className="text-red-600  flex justify-center mb-2">
                  {reasonCancelError}
                </p>
              )}

              <button
                className="bg-red-500 md:text-xl sm:text-sm text-xs hover:text-white-fff text-white font-bold py-2 px-4 rounded-3xl ml-0"
                type="button"
                onClick={handleAddReasonCancel}
              >
                Enviar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalRecordEconomicActivity;
