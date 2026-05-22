"use client";

import React from "react";

interface ModalValidateProps {
  isVisible: boolean;
  onClose: () => void;
  msj: string;
}

const ModalValidate: React.FC<ModalValidateProps> = ({
  isVisible,
  onClose,
  msj,
}) => {
  if (!isVisible) return null;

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
        <div className="modal rounded-3xl ">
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
            <h5 className="mb-4 text-2xl font-bold text-center text-blue-900 tracking-tight dark:text-blue-900 ">
              Advertencia
            </h5>
            <p className="mb-3 p-2 font-semibold font-montserrat text-justify text-blue-900 dark:text-blue-900">
              {msj}
            </p>
            <div className="flex justify-center mt-4">
              <button
                className="bg-gray-300 text-xl hover:bg-gray-400 dark:text-blue-900  text-blue-900  font-bold py-2 px-4 rounded-3xl ml-0"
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

export default ModalValidate;
