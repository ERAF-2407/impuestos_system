import React, { useState, useEffect, ChangeEvent } from "react";
import Carga from "@/app/components/Carga";
import { useRouter } from "next/navigation";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import { useSession } from "next-auth/react";
import { FormEvent } from "react";
import Modal from "@/app/components/Modal/Modal";
import axios from "axios";

import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";
import Image from "next/image";

interface ModalMethodsBdvIPGProps {
  isVisible: boolean;
  onClose: () => void;
  onDeclare?: () => void; // onDeclare es opcional
  data: any;
  isFunction?: boolean;
}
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

const ModalMethodsBdvIPG: React.FC<ModalMethodsBdvIPGProps> = ({
  isVisible,
  onClose,
  onDeclare,
  isFunction,
  data,
}) => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

  // Hooks deben estar fuera de condiciones
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  const [isLoading, setIsLoading] = useState(false);
  const [identification_number, setIdentificationNumber] = useState("");
  const [RifNumber, setRifNumber] = useState("");
  const [PhoneNumber, setPhoneNumber] = useState("");
  const [description, setDescription] = useState("");
  const [isJuridical, setIsJuridical] = useState(false);
  const [authMethod, setAuthMethod] = useState("1");
  const [processPayment, setProcessPayment] = useState(false);

  const [isOpenSend, setIsOpen] = useState(true);
  const [showModalSend, setShowModalSend] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [tokenTransaction, setTokenTransaction] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [sendToken, setSendToken] = useState("");

  const [type_currency, setTypeCurrency] = useState<
    string | number | readonly string[] | undefined
  >("1");
  const [type_account_bdv, setTypeAccountBDV] = useState<
    string | number | readonly string[] | undefined
  >("1");

  const [letter, setletter] = useState<string>("V");
  const [letterRif, setLetterRif] = useState<string>("J");

  const handleTypeCurrencyChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setTypeCurrency(valor);
  };

  const handleTypeAccountBDVChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const valor = event.target.value;
    setTypeAccountBDV(valor);
  };

  const handleLetterChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    // console.log("valor Letter");
    // console.log(valor);

    setletter(valor);
  };

  const handleLetterRifChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setLetterRif(valor);
  };

  const handleIdentificatorNumberChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const valor = event.target.value;
    setIdentificationNumber(valor);
  };
  const handleRifNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setRifNumber(valor);
  };

  const handlePhoneNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setPhoneNumber(valor);
  };
  const handleDescriptionChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setDescription(valor);
  };
  const handleTokenTransactionChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const valor = event.target.value;
    setSendToken(valor);
  };

  const handleAuthMethodChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setAuthMethod(event.target.value);
  };

  const handleModalSend = () => {
    setShowModalSend(!showModalSend);
  };

  const pushButtonSend = async () => {
    setIsLoading(true);
    let var_juridical = "";
    let var_letter_rif = "";

    if (isJuridical) {
      var_juridical = "true";
      var_letter_rif = letterRif;
    } else {
      var_juridical = "false";
    }

    const data_send = {
      amount: data.recordDataReceipt.invoice_amount,
      type_currency: type_currency,
      letter: letter,
      cedula: identification_number,
      Description: description,
      PhoneNumber: PhoneNumber,
      id_receipt_bdv_ipg: data.recordDataReceipt.invoice_id,
      letterRif: var_letter_rif,
      rif: RifNumber,
      checker_juridical_person: var_juridical,
      methoAuth: authMethod,
      type_account: type_account_bdv,
    };

    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const token = jwt.sign(data_send, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/pay/BDV/IPG/receipt/send`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const res = await JSON.parse(response.data.result);
      if (res.status) {
        setProcessPayment(true);
        setTokenTransaction(res.data_return.access_token);
        setPaymentId(res.data_return.paymentId);

        setIsLoading(false);
        // console.log(res);
      } else {
        // console.log(res.message);
        setIsLoading(false);
        setErrorMessage(res.message);
        return;
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
    setErrorMessage("");
  };

  const pushButtonProcess = async () => {
    setIsLoading(true);
    let var_juridical = "";
    let var_letter_rif = "";

    if (isJuridical) {
      var_juridical = "true";
      var_letter_rif = letterRif;
    } else {
      var_juridical = "false";
    }

    const data_send = {
      token_acceso: tokenTransaction,
      payment_id: paymentId,
      amount: data.recordDataReceipt.invoice_amount,
      bdv_ipg: "1",
      type_currency: type_currency,
      letter: letter,
      cedula: identification_number,
      Description: description,
      PhoneNumber: PhoneNumber,
      id_receipt_bdv_ipg: data.recordDataReceipt.invoice_id,
      letterRif: var_letter_rif,
      rif: RifNumber,
      checker_juridical_person: var_juridical,
      methoAuth: authMethod,
      type_account: type_account_bdv,
      send_token: sendToken,
    };

    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const token = jwt.sign(data_send, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/process/bdv/ipg/payment`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const res = await JSON.parse(response.data.result);
      if (res.status) {
        location.reload();
        setIsLoading(false);
        // console.log(res);
      } else {
        // console.log(res.message);
        setIsLoading(false);
        setErrorMessage(res.message);
        return;
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
    setErrorMessage("");
  };

  useEffect(() => {
    // if (!amount) {
    //   setAmount(data.recordDataReceipt.invoice_amount);
    // }
  }, [data]);

  useEffect(() => {
    console.log(isJuridical);
  }, [isJuridical]);

  if (!isVisible) return null;

  return (
    <>
      {/* <form onSubmit={paymentSendSubmit}> */}
      {isLoading && <Carga />}
      <div className="dialog-container">
        <div className="modal rounded-xl w-2/2 mx-2 sm:mx-auto md:mx-auto">
          <div
            id="modal_methods_transfer"
            className="p-6 bg-opacity-60 modal_declaration border round-modal shadow-2xl dark:border-bg-gray-900 relative"
          >
            <button
              className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => {
                setTypeCurrency("");
                setletter("");
                setRifNumber("");
                setTypeAccountBDV("");
                setIdentificationNumber("");
                setPhoneNumber("");
                setDescription("");
                setSendToken("");
                setAuthMethod("");
                onClose();
              }}
            >
              X
            </button>

            <div className="container">
              {data.recordDataReceipt.logo_img ? (
                <Image
                  src={`data:image/png;base64,${data.recordDataReceipt.logo_img}`}
                  className="object-contain ml-4"
                  width={300}
                  height={60}
                  alt="IPG"
                />
              ) : (
                <h4 className="mb-1 text-sm  sm:text-2xl md:text-2xl font-bold text-center tracking-tight dark:text-slate-500 text-slate-500  ">
                  {data.recordDataReceipt.name}
                </h4>
              )}

              <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
              {/* Cantidad adeudada */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Monto:
                  </label>
                </div>
                <div className="w-1/2 text-center text-xs sm:text-xl md:text-xl text-slate-500 ">
                  <b>{data.recordDataReceipt.invoice_amount} Bs</b>
                </div>
              </div>
              {/* Tipo de moneda */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Tipo de moneda:
                  </label>
                </div>
                <div className="w-2/3 text-right">
                  <select
                    className="w-full text-xs sm:text-base md:text-base colorInput bg-opacity-30 placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                    name={"type_currency"}
                    value={type_currency}
                    onChange={handleTypeCurrencyChange}
                  >
                    {/* <option value="" disabled>
                      Seleccione
                    </option> */}
                    <option selected value="1">
                      Bolivar Fuerte
                    </option>
                  </select>
                </div>
              </div>
              {/* Tipo de cuenta */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Tipo de cuenta:
                  </label>
                </div>
                <div className="w-2/3 text-right">
                  <select
                    className="w-full text-xs sm:text-base md:text-base colorInput bg-opacity-30 placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                    name={"type_account_bdv"}
                    value={type_account_bdv}
                    onChange={handleTypeAccountBDVChange}
                  >
                    {/* <option value="" disabled>
                      Seleccione
                    </option> */}
                    <option selected value="1">
                      Cuenta Ahorro
                    </option>
                    <option value="2">Cuenta Corriente</option>
                    <option value="3">Crédito Visa</option>
                    <option value="4">Crédito Mastercard</option>
                  </select>
                </div>
              </div>
              {/* Checkbox Lo Tengo */}
              <div className="flex justify-between px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Es juridico:
                  </label>
                </div>
                <div className="w-2/3 text-left ">
                  {/* <label
                  className="text-blue-900 text-base mb-2 text-center"
                >
                  Lo Tengo
                </label> */}
                  <label className="w-full switch">
                    <input
                      type="checkbox"
                      // id={`data-have-${requirement.expedient_id}`}
                      name="have"
                      checked={isJuridical || false}
                      onChange={(e) => {
                        // console.log("Buenas")
                        const value = e.target.checked;
                        setIsJuridical(value);
                        // console.log(isJuridical)
                      }}
                    />
                    <span className="sliderPayment"></span>
                  </label>
                </div>
              </div>
              {/* Identificación */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Identificación (C.I):
                  </label>
                </div>
                <div className="w-2/3 flex justify-between">
                  <div>
                    <select
                      className="w-full h-6 sm:h-9 md:h-9 text-xs sm:text-xl md:text-xl colorInput bg-opacity-30 placeholder:text-gray-400 pr-1 pt-1 pb-1 mr-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                      name={"letter"}
                      value={letter}
                      onChange={handleLetterChange}
                    >
                      <option selected value="V">
                        V
                      </option>
                      <option value="E">E</option>
                      <option value="P">P</option>
                    </select>
                  </div>
                  <div>
                    <input
                      className="w-full h-6 sm:h-9 md:h-9 text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                      type="text"
                      name="identification_number"
                      value={identification_number}
                      onChange={handleIdentificatorNumberChange}
                      readOnly={false}
                      required={true}
                      placeholder="E.J: 23XXXXXX"
                      maxLength={8}
                    />
                  </div>
                </div>
              </div>
              {/* Rif */}
              {isJuridical && (
                <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                  <div className="w-1/2 text-left">
                    <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                      RIF:
                    </label>
                  </div>
                  <div className="w-2/3 flex justify-between">
                    <div>
                      <select
                        className="w-full h-9 text-xs sm:text-xl md:text-xl colorInput bg-opacity-30 placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                        name={"letterRif"}
                        value={letterRif}
                        onChange={handleLetterRifChange}
                      >
                        <option selected value="J">
                          J
                        </option>
                        <option value="G">G</option>
                      </select>
                    </div>
                    <div>
                      <input
                        className="w-full h-9 text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium"
                        type="text"
                        name="RifNumber"
                        value={RifNumber}
                        onChange={handleRifNumberChange}
                        readOnly={false}
                        required={true}
                        placeholder="E.J: 23XXXXXXX"
                        maxLength={9}
                      />
                    </div>
                  </div>
                </div>
              )}
              {/* Número de Telefono */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Número de Telefono:
                  </label>
                </div>
                <div className="w-2/3">
                  <input
                    className={`w-full text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  text-blue-900`}
                    type={"string"}
                    name={"phone_number"}
                    value={PhoneNumber}
                    onChange={handlePhoneNumberChange}
                    readOnly={false}
                    required={true}
                    placeholder="E.J: 424XXXXXXX"
                    maxLength={10}
                  />
                </div>
              </div>
              {/* Número de Telefono */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Descripción:
                  </label>
                </div>
                <div className="w-2/3">
                  <input
                    className={`w-full text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900 `}
                    type={"string"}
                    name={"description"}
                    value={description}
                    onChange={handleDescriptionChange}
                    readOnly={false}
                    required={true}
                  />
                </div>
              </div>
              {/* Autenticación */}
              {!isJuridical && (
                <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
              )}
              {!isJuridical && (
                <div className="flex flex-col items-center">
                  <h3 className="mb-1 text-xs sm:text-2xl md:text-2xl font-bold text-center tracking-tight dark:text-slate-500 ">
                    Selecciona el método de autenticación
                  </h3>
                  <div className="flex space-x-4">
                    {/* Opción para SMS */}
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="authMethod"
                        value="1"
                        checked={authMethod === "1"}
                        onChange={handleAuthMethodChange}
                        className="mr-2"
                      />
                      <span className="text-blue-900 text-xs sm:text-base md:text-base">
                        Autenticación por SMS
                      </span>
                    </label>

                    {/* Opción para Email */}
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="authMethod"
                        value="2"
                        checked={authMethod === "2"}
                        onChange={handleAuthMethodChange}
                        className="mr-2"
                      />
                      <span className="text-blue-900 text-xs sm:text-base md:text-base">
                        Autenticación por Email
                      </span>
                    </label>
                  </div>
                </div>
              )}
              {processPayment && (
                <div>
                  <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
                  <div
                    className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl relative mb-7 text-center"
                    role="alert"
                  >
                    <span className="block sm:inline text-center  text-xs sm:text-2xl md:text-2xl">
                      Ingrese el Token que le fue enviado a su correo.
                    </span>
                  </div>

                  <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                    <div className="w-1/2 text-left pr-5">
                      <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                        Token:
                      </label>
                    </div>
                    <div className="w-2/3">
                      <input
                        className={`w-full text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  `}
                        type={"string"}
                        name={"sendToken"}
                        value={sendToken}
                        onChange={handleTokenTransactionChange}
                        readOnly={false}
                        required={true}
                      />
                    </div>
                  </div>
                  {/* <div className="flex flex-col items-center">
                    <h3 className="mb-1 text-2xl font-bold text-center tracking-tight dark:text-slate-500 ">
                      Ingrese el Token que le fue enviado a su correo.
                    </h3>
                  </div> */}
                </div>
              )}

              <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
              <div className="w-full text-center">
                {errorMessage && (
                  <div className="text-red-600 text-xs sm:text-xl md:text-xl text-center mb-4 font-montserrat">
                    {errorMessage}
                  </div>
                )}
                {!processPayment && (
                  <button
                    type="button"
                    className="bg-green-700 text-xs sm:text-xl md:text-xl text-white font-bold py-2 px-2 rounded-2xl ml-0 mt-3"
                    onClick={pushButtonSend}
                  >
                    Enviar
                  </button>
                )}
                {processPayment && (
                  <button
                    type="button"
                    className="bg-green-700 text-xs sm:text-xl md:text-xl text-white font-bold py-2 px-2 rounded-2xl ml-0 mt-3"
                    onClick={pushButtonProcess}
                  >
                    Procesar Pago
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* </form> */}
    </>
  );
};

export default ModalMethodsBdvIPG;
