"use client";

import React from "react";

interface ReceiptLine {
  product?: string;
  type_solvency?: string;
  lst_price_ptr?: string;
  lst_price?: string;
  date_create?: string;
  date_due?: string;
  totals_ptr?: string;
  totals_bs?: string;
}

interface ModalValidateProps {
  isVisible: boolean;
  onClose: () => void;
  data: {
    error: boolean;
    recibo: ReceiptLine[];
  };
}

const ModalValidate: React.FC<ModalValidateProps> = ({
  isVisible,
  onClose,
  data,
}) => {
  const totals = data.recibo ? data.recibo[0] : {};
  // Los elementos restantes son las líneas de detalle
  const lines = data.recibo.slice(1);

  const renderSolvencyType = (type: string | undefined) => {
    switch (type) {
      case "class_vehicle_id":
        return "Solvencia de patente vehicular";
      case "use_property_property_id":
        return "Solvencia de Inmuebles Urbanos y Periurbanos";
      case "by_taxpayer":
        return "Solvencia de contribuyente";
      case "use_property_comercial_id":
        return "Solvencia de licencia de actividad económica";
      default:
        return type;
    }
  };

  if (!isVisible) return null;

  return (
    <div
      className="flex justify-center items-center h-screen fixed top-0 left-0 w-full bg-gray-100 bg-opacity-30 backdrop-blur-sm z-[1000] px-4 py-2
"
    >
      <div
        className="modal rounded-sm w-full mx-2 md:mx-52  sm:mx-12 xs:mx-8 overflow-y-scroll "
        style={{
          maxHeight: "100vh",
          height: "80%",
          overflowY: "auto",
        }}
      >
        <div
          id="modal_documents"
          className="p-6 bg-opacity-60 modal_declaration border round-modal shadow-2xl dark:border-bg-gray-900 relative"
        >
          <button
            className="absolute top-0 right-0 m-4 bg-transparent text-blue-900 font-bold py-2 px-4 rounded hover:bg-red-500 hover:text-white  hover:rounded-full "
            onClick={() => onClose()}
          >
            X
          </button>

          <div className="container">
            <h4 className="mb-1 text-2xl font-bold text-center tracking-tight text-slate-500 dark:text-slate-500 ">
              Cálculo del recibo de solvencia
              <div className="border-t border-gray-300 mt-2 pt-2"></div>
            </h4>
            <div
              style={{
                position: "relative",
                maxHeight: "400px",
                overflowY: "auto",
              }}
            >
              <table className="w-full text-justify text-sm  rtl:text-center overflow-x-hidden text-white-fff dark:text-white-fff">
                <thead
                  style={{ position: "sticky", top: 0 }}
                  className="text-xs text-white-fff bg-slate-500 z-10"
                >
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-white whitespace-nowrap dark:text-white uppercase tracking-wider"
                    >
                      Producto
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-white whitespace-nowrap dark:text-white uppercase tracking-wider"
                    >
                      Tipo de Solvencia
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-white whitespace-nowrap dark:text-white uppercase tracking-wider"
                    >
                      Cantidad en UCD
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-white whitespace-nowrap dark:text-white uppercase tracking-wider"
                    >
                      Monto Mínimo
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-white whitespace-nowrap dark:text-white uppercase tracking-wider"
                    >
                      Fecha de creación
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-white whitespace-nowrap dark:text-white uppercase tracking-wider"
                    >
                      Fecha de vencimiento
                    </th>
                  </tr>
                </thead>
                <tbody className="w-2/3">
                  {lines.map((line, index) => (
                    <tr key={index} className="bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-900">
                        {line.product}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-900">
                        {renderSolvencyType(line.type_solvency)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-900">
                        {line.lst_price_ptr}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-900">
                        {line.lst_price}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-900">
                        {line.date_create}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-900">
                        {line.date_due}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-gray-300 mt-2 pt-2"></div>

            <div className="font-montserrat text-gray-700 dark:text-blue-900">
              <div className="flex flex-row mt-4">
                <div className="w-1/2"></div>

                <div className="w-1/2"></div>

                <div className="w-1/4 text-right pr-4">
                  <p className="font-bold">Precio total en UCD:</p>
                  <p className="font-bold">Precio total en Bolívares:</p>
                </div>

                <div className="w-1/4 text-left pr-10">
                  <p>{totals.totals_ptr}</p>
                  <p>{totals.totals_bs}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-300 mt-2 pt-2"></div>

            <div className="mb-3 p-2 font-semibold font-montserrat text-justify text-gray-700 dark:text-blue-900">
              <b>
                Acepto que toda la información aportada en este formulario son
                actualizados, fidedignos y asumo toda la responsabilidad
                conforme a lo estipulado en las ordenanzas municipales y que a
                tales efectos podrá ser fiscalizado sin previo aviso y cualquier
                incongruencia u omisiones podría ser sancionado. ¡Evite
                Sanciones!.
              </b>
            </div>

            <div className="border-t border-gray-300 mt-2 pt-2"></div>

            <div className="flex justify-center mx-24 mt-10">
              <button
                type="submit"
                className="bg-red-500 opacity-80 hover:opacity-100 text-white text-xl font-bold py-2 px-4 rounded-3xl mr-3"
              >
                Aceptar
              </button>
              <button
                className="bg-gray-300 text-xl hover:bg-gray-400 dark:text-blue-900 text-gray-700 font-bold py-2 px-4 rounded-3xl ml-3"
                onClick={() => onClose()}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModalValidate;
