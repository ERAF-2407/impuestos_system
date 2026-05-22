"use client";
import React from "react";
interface ModalProps {
  isVisible: boolean;
  dataSearch: any;
  onClose: () => void;
  onDeclare?: () => void;
  isFunction?: boolean;
}
const ModalCalculateDeclared: React.FC<ModalProps> = ({
  isVisible,
  dataSearch,
  onClose,
  onDeclare = () => {},
  isFunction = false,
}) => {
  if (!isVisible) return null;
  const handleDeclare = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (isFunction) {
      if (onDeclare.name !== "onDeclare") {
        onDeclare();
        event.preventDefault();
      }
    }
  };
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
        <div className="modal">
          <div
            id="modal_declaration"
            className="max-w-3xl p-8 bg-white rounded-lg shadow-lg relative border border-gray-300"
          >
            <button
              className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => onClose()}
            >
              X
            </button>
            <h5 className="mb-6 sm:text-xl md:text-3xl text-xl font-bold text-center text-slate-500 dark:text-slate-500 tracking-tight">
              Cálculo de la Clasificación
            </h5>
            <div className="border-t border-gray-300 mt-4 "></div>

            <p className="mt-4 text-gray-700 dark:text-gray-700 sm:text-xl md:text-xl text-xs text-justify">
              El monto a pagar por concepto del impuesto sobre vehículo, para el
              período <strong>{dataSearch.period}</strong>, es el siguiente:
            </p>
            <div className="border-t border-gray-300 mt-4"></div>

            <div className="mt-4 overflow-y-auto max-h-96 rounded-lg border border-gray-200">
              <table className="w-full text-left sm:text-sm md:text-sm text-xs  text-gray-800">
                <thead className="sticky top-0 bg-gray-100 text-gray-700">
                  <tr>
                    <th scope="col" className="px-6 py-3">
                      Clasificación del Vehículo
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Total Bs
                    </th>
                    <th scope="col" className="px-6 py-3">
                      Monto en U.C.D
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium">
                      {dataSearch.service_cost_name}
                    </td>
                    <td className="px-6 py-3 font-medium">
                      {dataSearch.total_service_cost}
                    </td>
                    <td className="px-6 py-3 font-medium">
                      {dataSearch.cost_ucd}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="border-t border-gray-300 mt-4"></div>

            <p className="mt-4 text-gray-700 dark:text-gray-700 sm:text-xl md:text-xl text-xs text-justify">
              Se generará un compromiso con el monto indicado, correspondiente
              al Impuesto Sobre Vehículo.
            </p>
            <div className="flex justify-between mt-8">
              <button
                type="submit"
                onClick={handleDeclare}
                className="bg-red-500 hover:bg-red-400 text-white sm:text-lg md:text-lg font-bold py-2 px-6 rounded-lg text-xs"
              >
                Declarar
              </button>
              <button
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 sm:text-lg md:text-lg text-xs font-bold py-2 px-6 rounded-lg"
                onClick={onClose}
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
export default ModalCalculateDeclared;
