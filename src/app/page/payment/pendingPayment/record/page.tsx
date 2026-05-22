"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect, useContext, useCallback, FormEvent } from "react";
import FooterEn from "@/app/components/Footer/FooterEn";
import LoadingOverlay from "@/app/components/Loader";
import Link from "next/link";
import axios from "axios";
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
import ModalPaymentMethods from "@/app/components/Modal/modalPaymentMethods";
import ModalAvailable from "@/app/components/Modal/ModalAvailableCredit";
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
interface taxCredidsFind {
  journal_name: string;
  title: string;
  amount: string;
  currency: string;
  id: string;
  position: string;
  digits: [];
  token: string;
}
interface paymentMethod {
  provider: string;
  name: string;
}
interface RecordInvoice {
  invoice_id: string;
  taxpayer: string;
  taxpayer_id: string;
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
  taxCredids: taxCredidsFind[];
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
  fiscal_credit_bs: number;
  methods_list: paymentMethod[];
}

interface RecordDataPaymentMethods {
  [key: string]: any;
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

export default function RecordInvoiceOpenInReview() {
  useDocumentTitle("Compromisos de Pagos Pendiente/ En revisión");

  const { id } = useParams();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  // const { dispatch } = useContext(GlobalContext);
  const { state, dispatch } = useContext(GlobalContext);
  const [isOpen, setIsOpen] = useState(true);

  const updateValue = (newValue: any) => {
    dispatch({ type: "UPDATE_VALUE", payload: newValue });
  };

  const [record, setRecord] = useState<RecordInvoice | null>(null);
  // const [payments, setPayments] = useState<RecordPaymentsIds | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [showModalAvailableCredit, setShowModalAvailableCredit] =
    useState(false);

  const [recordId, setRecordId] = useState("");

  const [showModalMethods, setShowModalMethods] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const [recordDataPaymentMethods, setRecordDataPaymentMethods] = useState<
    RecordDataPaymentMethods[]
  >([]);

  const [productName,setProductName] = useState<boolean>(false);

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
  const handleModalAvailableCredit = () => {
    setShowModalAvailableCredit(!showModalAvailableCredit);
  };

  const handleModal = () => {
    setShowModal(!showModal);
  };

  useEffect(() => {
    
    if((record?.invoice_lines?.length || 0) > 0 && record?.invoice_lines?.[0]?.product_name == "Impuesto municipal por Actividades Económicas"){       
      setProductName(true)
    }
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        if (!record) {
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
                  setRecord(result.invoice.record);
                  // console.log(result);
                  // console.log(result.result);

                  // setPayments(result.invoice.payment_ids);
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
                  setRecord(result.invoice.record);
                  // setPayments(result.invoice.payment_ids);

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
                setRecord(result.invoice.record);
                // setPayments(result.invoice.payment_ids);
                saveToLocalStorage(`invoicePaidRecord`, getId());
              }
            }
          };
          fetchInvoicePaid();
        }
      }
    }
  }, [
    session,
    router,
    id,
    isLoading,
    url,
    record,
    secretKey,
    getId,
    state.value,
  ]);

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

  const createSubmit = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();

    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    // const formData = new FormData(event.currentTarget);

    const data = {
      record,
      tax_id: recordId,
      taxpayer_session: session.user.taxpayer_session,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/account/invoice/add/fiscalCredit`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const res = await JSON.parse(response.data.result);
      if (res.status) {
        router.push("/page/payment/pendingPayment");
        setIsLoading(false);
      } else {
        // console.log(res.error);
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  function getModalMethodsPayment() {
    setShowModalMethods(true);
  }
  const paidButton = async () => {
    if (record && record.methods_list) {
      
      setRecordDataPaymentMethods(record?.methods_list);
    }

    const data = {
      // record,
      invoice_id: record?.invoice_id,
      taxpayer_session: session.user.taxpayer_session,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/validate/payment/micro`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const res = await JSON.parse(response.data.result);
      if (res.status == false) {
        // router.push("/page/payment/pendingPayment");
        setIsLoading(false);
        getModalMethodsPayment();
      } else {
        // console.log(res.error);
        alert("Su pago está siendo verificado");
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
      alert("Su pago está siendo verificado.");
      setIsLoading(false);
    }
  };

  if (!record) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <form onSubmit={createSubmit}>
        {isLoading && <Carga />}

        <div className=" flex flex-col ">
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col ">
              <div
                className="mx-2 mr-6  sm:mx-auto md:mx-auto  mt-10 mb-20
              
              "
              >
                {/* <NameTaxpayer data={taxpayerSession} /> */}
                <div className=" bg-gray-100 container shadow-lg rounded-lg p-2 m-2 my-2 ">
                  <div className="  flex  border-b-2 mt-2.5 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-0 md:mx-20">
                    <a href="/page/payment/pendingPayment">
                      <div className="  icono-grande">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer"
                        />
                      </div>
                    </a>
                    <div className="mx-2 sm:text-2xl md:text-2xl  flex justify-center  text-xl text-slate-500 font-montserrat">
                      <b>Compromisos de Pagos</b>
                    </div>
                  </div>
                  <div className="flex  md:mx-20 sm:mx-2 justify-start ">
                    <div
                      className={`mt-2 mb-4  sm:ml-10 md:ml-1 lg:ml-2 sm:mb-14 md:mb-65 text-white text-xs py-0 px-2  rounded-full  ${
                        record?.get_stateWS === "Abierto"
                          ? "bg-blue-600"
                          : "bg-lime-600"
                      }`}
                    >
                      {record?.get_stateWS}
                    </div>
                    <div className="items-center hidden  sm:hidden md:block sm:mx-12  md:ml-20 lg:mx-60 mx-20 justify-center text-center  mb-10  mt-2 text-xs sm:text-lg md:text-xl text-slate-600 font-montserrat ">
                      Planilla de pago
                    </div>
                    <div className="flex ml-2 sm:ml-1 md:ml-0 lg:ml-2 ">
                      {record?.get_stateWS === "Abierto" ? (
                        <div className=" mt-2 mb-1 sm:mb-10 md:mb-10   ml-2 flex md:justify-right md:items-right md:justify-right md:items-right justify-center items-center">
                          <button
                            type="button"
                            className="justify-center py-1 -ml-2 sm:ml-10 md:ml-0     text-xs sm:text-xs md:text-base  px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg "
                            onClick={paidButton}
                          >
                            <b>PAGAR</b>
                          </button>

                          <ModalPaymentMethods
                            isVisible={showModalMethods}
                            onClose={() => setShowModalMethods(false)}
                            data={{
                              recordDataPaymentMethods:
                                recordDataPaymentMethods,
                            }}
                            // totals={recordDataTotals}
                            // onAddAssoc={handleAddAssoc}
                          />
                        </div>
                      ) : null}
                      <div className=" mt-2 mb-1 sm:mb-10 md:mb-10 ml:20  ml-2 flex md:justify-right md:items-right md:justify-right md:items-right justify-center items-center ">
                        {record?.get_stateWS === "Abierto" ? (
                          <button
                            onClick={() => handleModalAvailableCredit()}
                            className="justify-center py-1 mr-2 px-2 border-blue-400  border-2 hover:bg-blue-400 hover:text-white text-blue-400 font-montserrat rounded-lg   text-xs sm:text-xs md:text-base"
                            type="button"
                          >
                            <b>CRÉDITO DISPONIBLE</b>
                          </button>
                        ) : null}
                        <button
                          onClick={() => handleDownloadPdf()}
                          className="justify-center py-1 mr-2 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg   text-xs sm:text-xs md:text-base"
                          type="button"
                        >
                          <b>IMPRIMIR</b>
                        </button>
                      </div>
                      {
                        productName
                          &&
                        <div className=" mt-2 mb-1 sm:mb-10 md:mb-10 ml:20  ml-2 flex md:justify-right md:items-right md:justify-right md:items-right justify-center items-center " >
                          <button
                            onClick={() => handleDownloadDetailPdf()}
                            className="justify-center py-1 mr-2 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg   text-xs sm:text-xs md:text-base"
                            type="button"
                          >
                            <b>IMPRIMIR DETALLADO</b>
                          </button>
                        </div>
                      }
                      
                    </div>
                  </div>
                  <div className="border-b-2 bg-gray-100 mx-2 sm:mx-2 md:mx-20  mb-4"></div>
                  {record?.fiscal_credit_bs ? (
                    <span className="mx-4 sm:mx-24  my-2 text-base text-blue-900 font-montserrat">
                      Credito disponible: {""}
                      <b className="text-black">
                        {record?.fiscal_credit_bs}{" "}
                      </b>{" "}
                      Bs.
                      <div className="border-b-2 bg-gray-100 mx-2 sm:mx-2 md:mx-20  mb-4"></div>
                    </span>
                  ) : null}
                  <div className="block sm:bloc k md:hidden">
                    <div className="items-center flex mx-2 justify-center text-center  mb-0  mt-2 text-sm sm:text-xl md:text-2xl text-slate-600 font-montserrat ">
                      Planilla de pago
                    </div>
                  </div>
                  <div className="mx-2 sm:mx-4 md:mx-24 ">
                    <div className="flex items-center mb-3">
                      <div className="w-1/3 text-left pr-5">
                        <b className="text-black w-2/3 text-sm font-montserrat">
                          Datos Generales
                        </b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Contribuyente
                        </label>
                      </div>
                      <div className="w-2/3 text-sm ">
                        <b>{record?.taxpayer}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          RIF
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.rif_taxpayer}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Número de recibo
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.number}</b>
                      </div>
                    </div>
                    {record?.p_declaration_code ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-sm font-montserrat">
                            Código declaración
                          </label>
                        </div>
                        <div className="w-2/3 text-sm">
                          <a
                            className="text-blue-600 hover:underline"
                            onClick={() => {
                              updateValue({ id: record?.p_declaration_id });

                              router.push("/page/declarations/declared/record");
                            }}
                          >
                            {record?.p_declaration_code}
                          </a>
                        </div>
                      </div>
                    ) : null}
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          {record?.type_invoice}
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.code}</b>
                      </div>
                    </div>
                    {record?.total_amount_declarartion ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-sm font-montserrat">
                            Monto declarado
                          </label>
                        </div>
                        <div className="w-2/3 text-sm">
                          <b>
                            {record?.total_amount_declarartion
                              ? formatNumber(record.total_amount_declarartion)
                              : ""}
                          </b>
                        </div>
                      </div>
                    ) : null}
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Fecha del recibo
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.date_invoice}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Fecha de vencimiento
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.date_due}</b>
                      </div>
                    </div>
                    {record?.period ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-sm font-montserrat">
                            Período
                          </label>
                        </div>
                        <div className="w-2/3 text-sm">
                          <b>{record?.period}</b>
                        </div>
                      </div>
                    ) : null}
                    {record?.direction ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-sm font-montserrat">
                            Dirección
                          </label>
                        </div>
                        <div className="w-2/3 text-sm">
                          <b>{record?.direction}</b>
                        </div>
                      </div>
                    ) : null}
                    {record?.discount_duration ? (
                      <div className="flex items-center mb-2">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-sm font-montserrat">
                            Discount duration
                          </label>
                        </div>
                        <div className="w-2/3 text-sm">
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
                    {isOpen && (
                      <Modal
                        isVisible={showModal}
                        onClose={() => setShowModal(false)}
                      />
                    )}
                    <div className="flex justify-between mt-4 overflow-x-auto">
                      {record?.payment_ids &&
                      record?.payment_ids.length > 0 &&
                      record?.get_stateWS !== "Abierto" ? (
                        <div className="w-full">
                          <div className="mt-5 mb-3 flex justify-center text-base text-blue-900 font-montserrat">
                            <b>Crédito fiscal</b>
                          </div>
                          <table className="w-full text-sm text-left rtl:text-center text-white-fff rounded-md dark:text-white-fff">
                            <thead className="text-sm text-white-fff bg-slate-500">
                              <tr>
                                <th className="border-b border-gray-300  dark:text-text-white text-white  px-4 py-2">
                                  Código
                                </th>
                                <th className="border-b border-gray-300  dark:text-white  text-white px-4 py-2">
                                  Monto
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {record?.taxCredids.map((dataItem, index) => (
                                <tr
                                  key={index}
                                  className="bg-white border-b dark:bg-white hover:bg-gray-50 dark:hover:bg-gray-300 cursor-pointer"
                                >
                                  <td className="px-0.5 py-4 font-medium text-slate-500 dark:text-slate-500">
                                    {dataItem.journal_name}
                                  </td>
                                  <td className="px-0.5 py-4 font-medium text-slate-500 dark:text-slate-500">
                                    {dataItem.amount}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <div className="mt-5 mb-3 flex justify-center text-base text-blue-900 font-montserrat">
                            <b>Pagos</b>
                          </div>
                          <SimpleTable
                            columns={columns_payments}
                            data={record?.payment_ids || []}
                          />
                        </div>
                      ) : (
                        <div className="w-full mx-4 sm:overflow-x-auto">
                          {/* Validación para taxCredids */}
                          {record?.taxCredids &&
                          record?.taxCredids.length > 0 ? (
                            <div className="w-full">
                              <div className="mt-5 mb-3 flex justify-center text-base text-blue-900 font-montserrat">
                                <b>Crédito fiscal</b>
                              </div>

                              <table className="w-full text-sm text-left rtl:text-center text-white-fff rounded-md dark:text-white-fff">
                                <thead className="text-sm text-white-fff bg-slate-500">
                                  <tr>
                                    <th className="border-b border-gray-300 px-4 py-2">
                                      Accion
                                    </th>
                                    <th className="border-b border-gray-300 px-4 py-2">
                                      Código
                                    </th>
                                    <th className="border-b border-gray-300 px-4 py-2">
                                      Monto
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {record?.taxCredids.map((dataItem, index) => (
                                    <tr
                                      key={index}
                                      className="bg-white border-b dark:bg-white hover:bg-gray-50 dark:hover:bg-gray-300 cursor-pointer"
                                    >
                                      <td className="px-0.5 py-4 font-medium text-slate-500 dark:text-slate-500">
                                        <a
                                          className="text-blue-600 hover:underline px-2"
                                          onClick={() => {
                                            handleModal();
                                            setRecordId(dataItem.id);
                                            setShowModal(true);
                                          }}
                                        >
                                          Añadir
                                        </a>
                                      </td>
                                      <td className="px-0.5 py-4 font-medium text-slate-500 dark:text-slate-500">
                                        {dataItem.journal_name}
                                      </td>
                                      <td className="px-0.5 py-4 font-medium text-slate-500 dark:text-slate-500">
                                        {dataItem.amount}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div className="w-full text-center mt-5 text-blue-900 font-montserrat">
                              No hay créditos fiscales ni pagos.
                            </div>
                          )}
                        </div>
                      )}
                      <div className="w-full flex justify-end mb-28 sm:mb-40 mt-12">
                        <div className="w-full flex justify-end mb-1">
                          <table className="text-right text-sm ">
                            <tbody>
                              <tr>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    Base imponible:
                                  </b>
                                </td>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat ms-10">
                                    <span>{record?.amount_untaxed}</span>
                                    &nbsp;Bs
                                  </b>
                                </td>
                              </tr>

                              <tr>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    Total:
                                  </b>
                                </td>
                                <td>
                                  <b
                                    id="amountBsInvoice"
                                    className="text-blue-900 text-sm font-montserrat"
                                  >
                                    <span>{record?.amount_untaxed}</span>
                                    &nbsp;Bs
                                  </b>
                                </td>
                              </tr>
                              <tr>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    Total en UCD:
                                  </b>
                                </td>
                                <td>
                                  <b
                                    id="amountPtrInvoice"
                                    className="text-blue-900 text-sm font-montserrat"
                                  >
                                    {record?.amount_ptr_total}
                                  </b>
                                </td>
                              </tr>

                              {/* Mapeo de los registros de pagos */}
                              {record?.payment_amount_records.map(
                                (datos_line: any, index: number) => (
                                  <tr key={index}>
                                    <td className="text-sm mt-2 text-blue-900 font-montserrat">
                                      <i>Pagado en {datos_line.date}</i>
                                    </td>
                                    <td>
                                      <b>{datos_line.amount}</b>
                                    </td>
                                  </tr>
                                )
                              )}

                              <tr>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    Cantidad adeudada:
                                  </b>
                                </td>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    <span className="oe_currency_value">
                                      {record?.residual}
                                    </span>
                                    &nbsp;Bs
                                  </b>
                                </td>
                              </tr>
                              <tr>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    Monto adeudado en UCD:
                                  </b>
                                </td>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    {record?.residual_ptr}
                                  </b>
                                </td>
                              </tr>
                              <tr>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    Total en USD:
                                  </b>
                                </td>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    {record?.total_value_usd}
                                  </b>
                                </td>
                              </tr>
                              <tr>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    Total en EUR:
                                  </b>
                                </td>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    {record?.total_value_eur}
                                  </b>
                                </td>
                              </tr>
                              <tr>
                                <td>
                                  <b
                                    id="ptr_total"
                                    className="text-blue-900 text-sm font-montserrat"
                                  >
                                    Total en PTR:
                                  </b>
                                </td>
                                <td>
                                  <b className="text-blue-900 text-sm font-montserrat">
                                    {record?.total_value_ptr}
                                  </b>
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                    <div className="border-t border-gray-300 mt-2 pt-2 "></div>
                    <div className="flex items-center mb-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xl font-montserrat">
                          Observación
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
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
      <ModalAvailable
        isVisible={showModalAvailableCredit}
        onClose={() => setShowModalAvailableCredit(false)}
        availableCredit={record?.fiscal_credit_bs ?? 0}
        acontInvoice={record?.invoice_id}
        amountUntaxed={record?.amount_untaxed}
        amountResidual={record?.residual}
      />
      <FooterEn />
    </>
  );
}
