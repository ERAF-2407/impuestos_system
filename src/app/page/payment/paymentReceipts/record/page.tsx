"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect, useContext, useCallback } from "react";
import Footer from "@/app/components/Footer/Footer";
import LoadingOverlay from "@/app/components/Loader";
import Link from "next/link";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Modal from "@/app/components/Modal/Modal";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";
import { GlobalContext } from "@/app/context/GlobalContext";
import TableComponent from "@/app/components/Table/Table";
import SimpleTable from "@/app/components/Table/SimpleTable";
import React from "react";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

interface UserSession {
  user: {
    email?: string;
    fullname?: string;
    user_id?: number;
    taxpayer_id?: string;
    session_id?: string;
    csrf_token?: string;
    check?: string;
    taxpayer_session?: string;
  };
}
interface ITaxpayer {
  name: string;
  taxpayer_id: string;
  user_id: number;
  rif: string;
  state: string;
  municipality: string;
  parish: string;
  sector: string;
  local_phone: string;
  cellphone: string;
  profile: boolean;
}

interface InvoiceLine {
  product_name: string;
  price_unit: string;
  price_unit_ptr: string;
  discount: Number;
  price_subtotal: string;
  price_ptr_subtotal: string;
}

interface RecordPaymentsIds {
  payment_date: string;
  reference: string;
  amount: any;
  remaining_amount: any;
  state: string;
}
interface paymentAmountRecords {
  amount: string;
  date: string;
}
interface RecordInvoice {
  // data : any ;
  invoice_id: string;
  taxpayer: string;
  get_stateWS: string;
  rif_taxpayer: string;
  number: string;
  p_declaration_id: any;
  p_declaration_code: any;
  total_amount_declarartion: any;
  declaration_date: string;
  type_invoice: string;
  code: string;
  direction: string;
  date_invoice: string;
  date_due: string;
  period: string;
  discount_duration: any;
  invoice_lines: InvoiceLine[];
  payment_ids: RecordPaymentsIds[];
  payment_amount_records: paymentAmountRecords[];
  amount_untaxed: string;
  amount_total: string;
  amount_ptr_total: string;
  residual: string;
  residual_ptr: string;
  total_value_usd: string;
  total_value_eur: string;
  total_value_ptr: string;
  name_tax: [];
  comment: string;
}
const columns_payments = [
  { label: "Fecha", key: "payment_date" },
  { label: "Código", key: "reference" },
  { label: "Monto", key: "amount" },
  { label: "Remanente", key: "remaining_amount" },
  { label: "Estado", key: "state" },
];

const columns_invoice = [
  // {label: "ID", key: "id",},
  { label: "Concepto", key: "product_name" },
  { label: "Monto en Bs", key: "price_unit" },
  { label: "Monto en UCD", key: "price_unit_ptr" },
  { label: "Descuento (%)", key: "discount" },
  { label: "Subtotal", key: "price_subtotal" },
  { label: "Subtotal en UCD", key: "price_ptr_subtotal" },
];

function formatNumber(num: number): string {
  // Convertir a string con dos decimales fijos, sin redondeo
  let [integerPart, decimalPart] = num.toFixed(2).split(".");

  // Formatear la parte entera (separar cada 3 dígitos con un punto)
  integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  // Unir parte entera y decimal, reemplazando el punto decimal por coma
  return `${integerPart},${decimalPart}`;
}

function formatNumberUCD(num: number): string {
  // Convertir a string con dos decimales fijos, sin redondeo
  let [integerPart, decimalPart] = num.toFixed(8).split(".");

  // Formatear la parte entera (separar cada 3 dígitos con un punto)
  integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  // Unir parte entera y decimal, reemplazando el punto decimal por coma
  return `${integerPart},${decimalPart}`;
}

export default function RecordInvoicePaid() {
  useDocumentTitle("Recibos de pago");

  const { id } = useParams();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const { state, dispatch } = useContext(GlobalContext);

  const [record, setRecord] = useState<RecordInvoice | null>(null);
  // const [payments, setPayments] = useState<RecordPaymentsIds | null>(null);

  // const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );

  const handleDownloadPdf = () => {
    const data = {
      record_id: getFromLocalStorage(`invoicePaidRecord`),
    };

    const token = jwt.sign(data, `${secretKey}`);

    var downloadUrl = `${url}/website/account/invoice/reportpdf/${token}`;
    var link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank"; // Abre el enlace en una nueva pestaña
    document.body.appendChild(link);
    link.click();
    // Elimina el enlace del DOM después de la descarga
    document.body.removeChild(link);
  };

  const handleDownloadDetailPdf = () => {
    const data = {
      record_id: getFromLocalStorage(`invoicePaidRecord`),
    };

    const token = jwt.sign(data, `${secretKey}`);

    var downloadUrl = `${url}/website/account/invoice/reportDetailPdf/${token}`;
    var link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank"; // Abre el enlace en una nueva pestaña
    document.body.appendChild(link);
    link.click();
    // Elimina el enlace del DOM después de la descarga
    document.body.removeChild(link);
  };

  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/declarations/declared");
    } else {
      return state.value.id;
    }
  }, [state.value, router]);

  function saveToLocalStorage(key: any, value: any) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }

  function getFromLocalStorage(key: any) {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : null;
    } catch (error) {
      console.error("Error getting from localStorage:", error);
      return null;
    }
  }
  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        if (!record) {
          const fetchTaxpayer = async () => {
            const data = {
              taxpayer_id: session.user.taxpayer_id,
              taxpayer_session: session.user.taxpayer_session,
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(`${url}/website/profile`, { token });
            if (result) {
              setTaxpayerSession(result.taxpayer_session);
            }
          };

          fetchTaxpayer();
          const fetchInvoicePaid = async () => {
            const storedRecord = getFromLocalStorage(`invoicePaidRecord`);

            if (storedRecord) {
              let record_id = null;
              if (state.value === null) {
                record_id = null;
              } else if (!state.value) {
                record_id = null;
              } else {
                record_id = state.value.id;
              }
              if (record_id === null) {
                const data = {
                  invoice_id: storedRecord,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/account/invoice/payment/bills/record/`,
                  { token }
                );
                if (result) {
                  // console.log("result1");
                  // console.log(result);
                  // console.log(result.invoice.record);
                  setRecord(result.invoice.record);
                  // setPayments(result.invoice.payment_ids);
                  console.log("Mostrando la data de la factura")
                  console.log(result)
                  console.log(result.invoice.record.type_invoice)
                  console.log(result.invoice.record.invoice_lines[0].product_name)
                }
              } else if (storedRecord !== record_id) {
                const data = {
                  invoice_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/account/invoice/payment/bills/record/`,
                  { token }
                );
                if (result) {
                  // console.log("result2");
                  // console.log(result);

                  setRecord(result.invoice.record);
                  // setPayments(result.invoice.payment_ids);

                  saveToLocalStorage(`invoicePaidRecord`, record_id);
                }
              } else {
                const data = {
                  invoice_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/account/invoice/payment/bills/record/`,
                  { token }
                );
                if (result) {
                  // console.log("result3");
                  // console.log(result);
                  setRecord(result.invoice.record);
                  // setPayments(result.invoice.payment_ids);

                  // console.log(result);
                  saveToLocalStorage(`invoicePaidRecord`, record_id);
                }
              }
            } else {
              const data = {
                invoice_id: getId(),
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/account/invoice/payment/bills/record/`,
                { token }
              );
              if (result) {
                // console.log("result4");
                // console.log(result);

                setRecord(result.invoice.record);
                // setPayments(result.invoice.payment_ids);
                // console.log(result);
                saveToLocalStorage(`invoicePaidRecord`, getId());
              }
            }
          };
          fetchInvoicePaid();
        }
      }
    }
  }, [session, router, id, url, record, secretKey, getId, state.value]);

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }
  return (
    <>
      <form>
        {isLoading && <Carga />}

        <div className=" flex flex-col   items-center justify-center">
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20 ">
                <NameTaxpayer data={taxpayerSession} />
                <div className="bg-gray-100 container shadow-lg rounded-lg p-2 m-2 w-[21rem] sm:w-[80rem] md:w-[80rem]">
                  <div className="  flex  border-b-2 mt-2 sm:mt-10 md:mt-5 mb items-center mx-1 sm:mx-1 md:mx-1">
                    <a href="/page/payment/paymentReceipts">
                      <div className="icono-grande mr-2 sm:mr-8 md:mr-8">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer"
                        />
                      </div>
                    </a>
                    <div className="mx-2 flex justify-center  mb-1  sm:text-2xl md:text-2xl text-slate-500 font-montserrat">
                      <b>Recibos de Pago</b>
                    </div>
                  </div>
                  <div className="flex mx-2 md:mx-20 sm:mx-20 justify-start ">
                    <div className=" justify-start mx-2  sm:mx-2 md:mx-2  bg-lime-600 mt-5 mb-2   hover:bg-lime-600    sm:ml-10 md:ml-10 sm:mb-14 md:mb-14 text-white text-xs py-0 px-1  rounded-full ">
                      {record?.get_stateWS}
                    </div>

                    <div className="items-center  flex mx-auto  text-center justify-center  mb-1 text-xs sm:text-xl md:text-2xl text-slate-600 font-montserrat ">
                      Recibo de Pago
                    </div>
                    <div className=" mt-2 mb-1 sm:mb-10 md:mb-10  mx-2 ml-2 flex md:justify-right md:items-right md:justify-right md:items-right justify-center items-center">
                      <button
                        onClick={() => handleDownloadPdf()}
                        className="justify-center py-1 mr-2 px-2 border-blue-400  border-2 hover:bg-blue-400 hover:text-white text-blue-400 font-montserrat rounded-lg   text-xs sm:text-base md:text-base"
                        type="button"
                      >
                        <b>IMPRIMIR</b>
                      </button>
                    </div>
                    {record?.invoice_lines?.some((line) => line.product_name === "Impuesto municipal por Actividades Económicas") && (
                      <div className=" mt-2 mb-1 sm:mb-10 md:mb-10 ml:20  ml-2 flex md:justify-right md:items-right md:justify-right md:items-right justify-center items-center " >
                        <button
                          onClick={() => handleDownloadDetailPdf()}
                          className="justify-center py-1 mr-2 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg   text-xs sm:text-xs md:text-base"
                          type="button"
                        >
                          <b>IMPRIMIR DETALLADO</b>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="border-b-2 bg-gray-100 sm:mx-20 md:mx-2 mx-2 mb-2 mt-1 md:-mt-8"></div>

                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-3">
                      <div className="w-1/3 text-left pr-5">
                        <b className="text-black w-2/3 sm:text-sm md:text-sm text-xs font-montserrat">
                          Datos Generales
                        </b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                          Contribuyente
                        </label>
                      </div>
                      <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                        <b>{record?.taxpayer}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                          RIF
                        </label>
                      </div>
                      <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                        <b>{record?.rif_taxpayer}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                          Número de recibo
                        </label>
                      </div>
                      <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                        <b>{record?.number}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                          {record?.type_invoice}
                        </label>
                      </div>
                      <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                        <b>{record?.code}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                          Fecha del recibo
                        </label>
                      </div>
                      <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                        <b>{record?.date_invoice}</b>

                        <b>{record?.p_declaration_id}</b>
                      </div>
                    </div>
                    {record?.p_declaration_code ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                            Licencia Declarada
                          </label>
                        </div>
                        <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                          <b>{record?.p_declaration_code}</b>
                        </div>
                      </div>
                    ) : null}

                    {record?.total_amount_declarartion ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                            Monto Declarado
                          </label>
                        </div>
                        <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                          <b>
                            {record?.total_amount_declarartion
                              ? formatNumber(record.total_amount_declarartion)
                              : ""}
                          </b>
                        </div>
                      </div>
                    ) : null}
                    {record?.declaration_date ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                            Fecha de Declaración
                          </label>
                        </div>
                        <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                          <b>{record?.declaration_date}</b>
                        </div>
                      </div>
                    ) : null}
                    {/* <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">Monto en UCD</label>
                        </div>
                        <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                            <b>{record?.type_invoice}</b>
                        </div>
                        </div> */}
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                          Fecha de vencimiento
                        </label>
                      </div>
                      <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                        <b>{record?.date_due}</b>
                      </div>
                    </div>
                    {record?.period ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                            Período
                          </label>
                        </div>
                        <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                          <b>{record?.period}</b>
                        </div>
                      </div>
                    ) : null}
                    {record?.direction ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                            Dirección
                          </label>
                        </div>
                        <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                          <b>{record?.direction}</b>
                        </div>
                      </div>
                    ) : null}
                    {record?.discount_duration ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                            Discount duration
                          </label>
                        </div>
                        <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                          <b>{record?.discount_duration}</b>
                        </div>
                      </div>
                    ) : null}

                    <div className="border-t border-gray-300 mt-2 pt-2 "></div>
                    <div className="overflow-x-auto">
                      <SimpleTable
                        columns={columns_invoice}
                        data={record?.invoice_lines || []}
                      />
                    </div>
                    <div className="border-t border-gray-300 mt-2 pt-2 "></div>
                    <div className="flex justify-start overflow-x-auto gap-x-4">
                      <div className="w-1/1">
                        <div className="mt-5 mb-3 flex justify-center text-base text-blue-900 font-montserrat">
                          <b>Pagos</b>
                        </div>
                        <SimpleTable
                          columns={columns_payments}
                          data={record?.payment_ids || []}
                        />
                      </div>

                      <div className="w-1/2  flex ml-60 lg:ml-60 justify-items-end">
                        <table className="flex text-right sm:text-sm md:text-sm text-xs px-18 ms-16">
                          <tbody>
                            <tr>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {" "}
                                  Base imponible:
                                </b>
                              </td>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat ms-10">
                                  <span>{record?.amount_untaxed}</span>
                                  &nbsp;Bs
                                </b>
                              </td>
                            </tr>

                            <tr>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {" "}
                                  Total:
                                </b>
                              </td>
                              <td>
                                <b
                                  id="amountBsInvoice"
                                  className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat"
                                >
                                  <span>{record?.amount_untaxed}</span>
                                  &nbsp;Bs
                                </b>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {" "}
                                  Total en UCD:
                                </b>
                              </td>
                              <td>
                                <b
                                  id="amountPtrInvoice"
                                  className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat"
                                >
                                  {record?.amount_ptr_total}
                                </b>
                              </td>
                            </tr>

                            {record?.payment_amount_records.map(
                              (datos_line: any, index: number) => (
                                <tr key={index}>
                                  <td className="sm:text-sm md:text-sm text-xs lg:ml-2 sm:-mr-2 mt-2 text-blue-900 font-montserrat">
                                    <span className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                      <i>Pagado en {datos_line.date}</i>
                                      <div className="border-t border-gray-300 mt-2 pt-2"></div>
                                    </span>
                                  </td>
                                  <td>
                                    <span className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                      <b>{datos_line.amount}</b>
                                      <div className="border-t border-gray-300 mt-2 pt-2"></div>
                                    </span>
                                  </td>
                                </tr>
                              )
                            )}
                            <tr>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  Cantidad adeudada:
                                </b>
                              </td>
                              <td className="border-top border-bottom">
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  <span className="oe_currency_value">
                                    {record?.residual}
                                  </span>
                                  &nbsp;Bs
                                </b>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  Monto adeudado en UCD:
                                </b>
                              </td>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {record?.residual_ptr}
                                </b>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {" "}
                                  Total en USD:
                                </b>
                              </td>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {record?.total_value_usd}
                                </b>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {" "}
                                  Total en EUR:
                                </b>
                              </td>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {record?.total_value_eur}
                                </b>
                              </td>
                            </tr>
                            <tr>
                              <td>
                                <b
                                  id="ptr_total"
                                  className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat"
                                >
                                  Total en PTR:
                                </b>
                              </td>
                              <td>
                                <b className="text-blue-900 sm:text-sm md:text-sm text-xs font-montserrat">
                                  {record?.total_value_ptr}
                                </b>
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        {/* <b>{record?.discount_duration}</b> */}
                        {/* <SimpleTable columns={columns_payments} data={record?.payment_ids || []} /> */}
                      </div>
                    </div>
                    <div className="border-t border-gray-300 mt-2 pt-2 "></div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 sm:text-xl md:text-xl text-xs font-montserrat">
                          Observación
                        </label>
                      </div>
                      <div className="w-2/3 sm:text-sm md:text-sm text-xs">
                        <b>{record?.comment}</b>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
      <Footer />
    </>
  );
}
