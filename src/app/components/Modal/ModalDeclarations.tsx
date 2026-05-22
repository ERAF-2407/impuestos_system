import React, { useState } from "react";
import Carga from "../Carga";
import { useRouter } from "next/navigation";
import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";

interface ModalDeclarationsProps {
  isVisible: boolean;
  onClose: () => void;
  data: any;
}

/**
 * Convierte un File en un objeto listo para Odoo.
 * Si no hay archivo devuelve undefined.
 */
/*export const convertedImageToBase64 = async (
  file?: File | null
): Promise<{ name: string; datas: string; mimetype: string } | undefined> => {
  if (!file) return undefined;

  // MIME por file.type o inferido de la extensión
  let mime = file.type;
  if (!mime || mime === 'application/octet-stream') {
    const ext = file.name.split('.').pop()?.toLowerCase();
    mime =
      { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif' }[
        ext!
      ] || 'image/png';
  }

  // A base64
  const base64 = await new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.readAsDataURL(file);
    r.onload = () => res((r.result as string).split(',')[1]);
    r.onerror = rej;
  });

  return { name: file.name, datas: base64, mimetype: mime };
};
*/
const ModalDeclarations: React.FC<ModalDeclarationsProps> = ({
  isVisible,
  onClose,
  data,
}) => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

  // Hooks deben estar fuera de condiciones
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);

  const sendDeclarationsConfirm = async () => {
    setIsLoading(true);

    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(
      `${url}/website/declarations/economic/activities/write`,
      { token }
    );
    if (result) {
      router.push("/page/declarations/notDeclarations");
      setIsLoading(false);
    }
    setIsLoading(false);
  };

  function formatValue(amount: number): string {
    return amount
      .toFixed(2) // Limita a dos decimales
      .replace(/\B(?=(\d{3})+(?!\d))/g, "x") // Inserta separador 'x' cada tres dígitos
      .replace(".", ",") // Reemplaza el punto decimal con coma
      .replace(/x/g, "."); // Cambia 'x' al separador de miles (punto)
  }

  function formatValueUCD(amount: number): string {
    const [integerPart, decimalPart] = amount.toFixed(8).split("."); // Divide en parte entera y decimal
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, "."); // Agrega punto como separador de miles en la parte entera
    return `${formattedInteger},${decimalPart}`; // Une la parte entera y decimal con coma como separador
  }

  if (!isVisible) return null;

  return (
    <>
      {isLoading && <Carga />}
      <div
        className="flex justify-center items-center h-screen fixed top-0 left-0 w-full bg-gray-100 bg-opacity-30 backdrop-blur-sm z-[1000] px-4 py-8
"
      >
        {/* <div className="modal rounded-sm  w-full  mx-2 md:mx-52 sm:mx-12  xs:mx-8  md:overflow-y-scroll md:max-h-full sm:overflow-y-scroll sm:max-h-full xs:overflow-y-scroll xs:max-h-full overflow-y-scroll max-h-full "> */}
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
            className="p-2 sm:p-4 md:p-6 bg-opacity-60 modal_declaration border round-modal shadow-2xl dark:border-bg-gray-900 relative"
          >
            <button
              className="absolute top-0 right-0 m-2  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => onClose()}
            >
              X
            </button>

            <div className="container ">
              <h4 className="mb-1 sm:text-xl md:text-2xl text-sm font-bold text-center tracking-tight text-slate-500 dark:text-slate-500 ">
                Cálculo De Declaraciónes
                <div className="border-t border-gray-300 mt-2 pt-2 mx-1 sm:mx-10 md:mx-10"></div>
              </h4>
              <div
                style={{
                  position: "relative",
                  maxHeight: "400px",
                  overflowY: "auto",
                }}
              >
                <table className="w-full overflow-y-auto    text-justify sm:text-sm md:text-sm text-xs  rtl:text-center overflow-x-hidden text-white-fff dark:text-white-fff">
                  <thead
                    style={{ position: "sticky", top: 0 }}
                    className="text-xs text-white-fff bg-slate-500 z-10"
                  >
                    <tr>
                      <th scope="col" className="sm:px-10 md:px-10 px-1 py-2">
                        Actividad Ecónomica
                      </th>

                      {data?.recordDataCalculate[0].pre_declared ? (
                        <th
                          scope="col"
                          className="sm:px-10 md:px-15 px-3   py-2  "
                        >
                          Monto a declarar
                        </th>
                      ) : null}

                      {data?.recordDataCalculate[0].discount ? (
                        <th
                          scope="col"
                          className="px-2 sm:px-5 md:px-10   py-2  "
                        >
                          Monto Deducible
                        </th>
                      ) : null}
                      <th
                        scope="col"
                        className="px-1 sm:px-5 md:px-10    py-2  "
                      >
                        Monto declarado
                      </th>
                      <th scope="col" className="px-4 sm:px-5 md:px-10 py-2 ">
                        Monto declarado en UCD
                      </th>
                      <th scope="col" className="px-2 sm:px-5 md:px-10 py-2 ">
                        Alícuota
                      </th>
                      <th scope="col" className="px-1 sm:px-5 md:px-10 py-2 ">
                        Tributo Devengado
                      </th>
                      <th scope="col" className="px-1 sm:px-5 md:px-10 py-2 ">
                        Cantidad en UCD
                      </th>
                      <th scope="col" className="px-1 sm:px-5 md:px-10 py-2 ">
                        Monto Mínimo
                      </th>
                    </tr>
                  </thead>
                  <tbody className="w-2/3">
                    {data?.recordDataCalculate.map((datos_line: any) => (
                      <tr
                        key={datos_line.economic_activity_id}
                        className="bg-white border-b cursor-pointer dark:bg-white hover:bg-gray-100"
                      >
                        <th
                          scope="row"
                          className="px-1 sm:px-5 md:px-5 py-2 font-medium text-slate-500 dark:text-slate-500"
                        >
                          {datos_line.economic_activity_id}
                        </th>
                        {datos_line.pre_declared ? (
                          <td className="px-1 sm:px-5 md:px-10 py-2  font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                            {datos_line.pre_declared}
                          </td>
                        ) : null}

                        {datos_line.discount ? (
                          <td className="px-1 sm:px-5 md:px-10 py-2  font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                            {datos_line.discount}
                          </td>
                        ) : null}

                        <td className="px-10 py-2  font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                          {datos_line.declared_amount}
                        </td>
                        <td className="px-5 py-2 font-medium text-slate-500 whitespace-normal dark:text-slate-500">
                          {datos_line.declared_amount_ptr}
                        </td>
                        <td className="px-5 py-2 font-medium text-slate-500 whitespace-normal dark:text-slate-500">
                          {datos_line.amount}
                        </td>
                        <td className="px-5 py-2 font-medium text-slate-500 whitespace-normal dark:text-slate-500">
                          {datos_line.bs_amount}
                        </td>
                        <td className="px-5 py-2 font-medium text-slate-500 whitespace-normal dark:text-slate-500">
                          {datos_line.ptr_amount}
                        </td>
                        <td className="px-5 py-2 font-medium text-slate-500 whitespace-normal dark:text-slate-500">
                          {datos_line.minimun_amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-gray-300 mt-2 pt-2 mx-1 sm:mx-10 md:mx-10"></div>

              <div className="flex justify-end mb-3 p-2 font-montserrat text-right text-gray-700 dark:text-blue-900">
                {data.retentionData?.retention_amount ? (
                  <table>
                    <tbody>
                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Declarado:{" "}
                          </b>
                        </td>

                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValue(
                              data?.recordDataTotals[0].total_amount
                            )}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Declarado en UCD:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValueUCD(
                              data?.recordDataTotals[0].t_amount_ptr_declared
                            )}
                          </span>
                        </td>
                      </tr>

                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Impuesto devengado:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValue(
                              data?.recordDataTotals[0]
                                .total_bs_amount_devengado
                            )}
                          </span>
                        </td>
                      </tr>

                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Impuesto devengado en UCD:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValueUCD(
                              data?.recordDataTotals[0]
                                .total_bs_amount_devengado_ucd
                            )}
                          </span>
                        </td>
                      </tr>

                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Monto de la retención:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValue(
                              data?.recordDataTotals[0].retention_amount
                            )}
                          </span>
                        </td>
                      </tr>

                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Total a pagar:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValue(
                              data?.recordDataTotals[0].total_bs_amount
                            )}
                          </span>
                        </td>
                      </tr>

                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Total a pagar en UCD:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValueUCD(
                              data?.recordDataTotals[0].total_ptr_amount
                            )}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                ) : (
                  <table>
                    <tbody>
                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Declarado:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValue(
                              data?.recordDataTotals[0].total_amount
                            )}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Declarado en UCD:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValueUCD(
                              data?.recordDataTotals[0].t_amount_ptr_declared
                            )}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Tributo devengado:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValue(
                              data?.recordDataTotals[0].total_bs_amount
                            )}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <b className="text-sm sm:text-sm md:text-base">
                            {" "}
                            Tributo devengado en UCD:{" "}
                          </b>
                        </td>
                        <td className="px-0 sm:px-2 md:px-4 text-left">
                          <span>
                            {formatValueUCD(
                              data?.recordDataTotals[0].total_ptr_amount
                            )}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>

              <div className="border-t border-gray-300 mt-2 pt-2 mx-1 sm:mx-10 md:mx-10"></div>

              <div className="mb-3 p-2 font-semibold font-montserrat text-justify text-gray-700 dark:text-blue-900">
                <b className=" text-xs sm:text-xs md:text-base ">
                  Declaro que toda la información que he consignado en este
                  formulario es fidedigna, verdadera, correcta, actualizada y
                  puede ser verificada; por ende, asumo las responsabilidades
                  civiles, penales y administrativas en las que pudiera incurrir
                  de acuerdo a la legislación venezolana en caso decada; por
                  ende, asumo las responsabilidades civiles, penales y
                  administrativas en las que pudiera incurrir de acuerdo a la
                  legislación venezolana en caso decada; por ende, asumo las
                  responsabilidades civiles, penales y administrativas en las
                  que pudiera incurrir de acuerdo a la legislación venezolana en
                  caso de incongruencias u omisiones en esta declaración, y que
                  ha tales efectos podré ser inspeccionado o fiscalizado en
                  cualquier momento y sin previo aviso ¡Evite ser sancionado!.
                </b>
              </div>

              <div className="border-t border-gray-300 mt-2 pt-2 mx-1 sm:mx-10 md:mx-10"></div>

              <div className="flex justify-center  space-x-20 sm:mx-10 md:mx-24  mt-1 sm:mt-5 md:mt-10">
                <button
                  type="button"
                  className="bg-red-500 opacity-80 hover:opacity-100 text-white font-bold py-2 px-4 rounded-3xl mr-3 text-xs sm:text-lg md:text-xl "
                  onClick={() => sendDeclarationsConfirm()}
                >
                  Declarar
                </button>
                <button
                  className="bg-gray-300 text-xs sm:text-lg md:text-xl hover:bg-gray-400 dark:text-blue-900 text-gray-700 font-bold py-2 px-4 rounded-3xl ml-3"
                  onClick={() => onClose()}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalDeclarations;
