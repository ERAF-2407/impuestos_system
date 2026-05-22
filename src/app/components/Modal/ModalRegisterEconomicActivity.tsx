"use client"

import React from 'react';
interface ModalRegisterEconomicActivityProps {
    isVisible: boolean;
    onClose: () => void;
  }
  
  const ModalRegisterEconomicActivity: React.FC<ModalRegisterEconomicActivityProps> = ({
    isVisible,
    onClose,
  }) => {
    if (!isVisible) return null

    return (
      <>
        <div className="dialog-container ">
          <div className="modal rounded-3xl ">
            <div
              id="modal_declaration"
              className="max-w-lg p-6 bg-opacity-60 border round-modal shadow-2xl dark:border-bg-gray-700 relative"
            >
              <button
                className="absolute top-0 right-0 m-4 bg-transparent text-blue-900 font-bold py-2 px-4 rounded focus:outline-none"
                onClick={() => onClose()}
              >
                X
              </button>
              <h5 className="mb-4 text-2xl font-bold  text-slate-500 text-center tracking-tight dark:text-slate-500 ">
                Declaración jurada
              </h5>
              <p className="mb-3 p-2 font-semibold font-montserrat text-justify text-gray-700 dark:text-blue-900">
                Declaro que toda la información que he consignado en este
                formulario es fidedigna, verdadera, correcta, actualizada y
                puede ser verificada; por ende, asumo las responsabilidades
                civiles, penales y administrativas en las que pudiera incurrir
                de acuerdo a la legislación venezolana en caso de incongruencias
                u omisiones en esta declaración, y que ha tales efectos podré
                ser inspeccionado o fiscalizado en cualquier momento y sin
                previo aviso ¡Evite ser sancionado!
              </p>
              <div className="flex justify-between mx-24 mt-10">
                <button
                  type="submit"
                  className="bg-red-500 opacity-80 hover:opacity-100 text-white text-xl font-bold py-2 px-4 rounded-3xl"
                >
                  Declarar
                </button>
                <button
                  className="bg-gray-300 text-xl hover:bg-gray-400 dark:text-blue-900 text-gray-700 font-bold py-2 px-4 rounded-3xl ml-0"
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

export default ModalRegisterEconomicActivity;
