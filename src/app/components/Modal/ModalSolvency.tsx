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
      <div className="dialog-container  ">
        <div className="modal rounded-3xl ">
          <div
            id="modal_declaration"
            className="max-w-lg  p-8 bg-opacity-60 border round-modal shadow-2xl dark:border-bg-gray-700 relative"
          >
            <button
              className="absolute top-0 right-0 m-4 bg-transparent text-blue-900 font-bold py-2 px-4 rounded focus:outline-none"
              onClick={() => onClose()}
            >
              X
            </button>
            <h5 className="mb-4 text-2xl font-bold text-center text-blue-900 tracking-tight dark:text-blue-900 ">
              Solvencia
            </h5>
            <p className="mb-3 p-2 font-semibold font-montserrat  text-justify text-blue-900 dark:text-blue-900">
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
