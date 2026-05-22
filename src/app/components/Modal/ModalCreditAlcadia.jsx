"use client";

import React from "react";
import Carga from "../Carga";

const Modal = ({ isVisible, onClose, onDeclare,isLoading}) => {
  if (!isVisible) return null;
  // const handleDeclare = (event) => {
  //   onDeclare();
  //   event.preventDefault();

  //   // onDeclare();
  // };

  return (
    <>
      <div
        className="
          flex justify-center items-center
          h-screen fixed top-0 left-0 w-full
          bg-gray-100 bg-opacity-30 backdrop-blur-sm
          z-[1000]
          px-4 py-8
        "
      >
        {isLoading && <Carga />}

        <div className="modal">
          <div
            id="modal_declaration"
            className="max-w-lg p-6 bg-opacity-60 border round-modal shadow-2xl dark:border-bg-gray-700 relative"
          >
            <button
              className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => onClose()}
            >
              X
            </button>
            <h5 className="mb-4 text-sm sm:text-2xl md:text-2xl font-bold text-center text-blue-900 tracking-tight dark:text-blue-900 ">
              Declaración jurada
            </h5>
            <p className="mb-3 p-2 font-semibold font-montserrat text-justify text-blue-900 dark:text-blue-900 text-xs sm:text-base md:text-base">
              Declaro que toda la información que he consignado en este
              formulario es fidedigna, verdadera, correcta, actualizada y puede
              ser verificada; por ende, asumo las responsabilidades civiles,
              penales y administrativas en las que pudiera incurrir de acuerdo a
              la legislación venezolana en caso de incongruencias u omisiones en
              esta declaración, y que ha tales efectos podré ser inspeccionado o
              fiscalizado en cualquier momento y sin previo aviso ¡Evite ser
              sancionado!
            </p>
            <div className="flex justify-between mx-2 sm:mx-24 md:mx-24 mt-10">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation(); // Evita que el evento suba al contenedor
                  e.preventDefault(); // Previene cualquier comportamiento predeterminado
                  onDeclare(); // Ejecuta handleSubmit
                }}
                className="bg-red-500 opacity-80 hover:opacity-100 text-white text-xs sm:text-xl md:text-xl font-bold py-2 px-4 rounded-3xl"
              >
                Declarar
              </button>
              <button
                className="bg-gray-300 text-xs sm:text-xl md:text-xl hover:bg-gray-400 dark:text-blue-900  text-blue-900  font-bold py-2 px-4 rounded-3xl ml-0"
                onClick={() => onClose()}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Modal;
