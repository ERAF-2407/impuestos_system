import React, { useState, useEffect, ChangeEvent, useContext } from "react";
import Carga from "@/app/components/Carga";
import { useRouter } from "next/navigation";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import { useSession } from "next-auth/react";
import { FormEvent } from "react";
import Modal from "@/app/components/Modal/Modal";
import axios from "axios";
import { GlobalContext } from "@/app/context/GlobalContext";

import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";
import Image from "next/image";

interface ModalMethodsBancoActivoProps {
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

interface BanksList {
  code: string;
  name: string;
}

const ModalMethodsBancoActivo: React.FC<ModalMethodsBancoActivoProps> = ({
  isVisible,
  onClose,
  onDeclare,
  isFunction,
  data,
}) => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

  const { dispatch } = useContext(GlobalContext);

  const updateValue = (newValue: any) => {
    dispatch({ type: "UPDATE_VALUE", payload: newValue });
  };

  // Hooks deben estar fuera de condiciones
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  const [isLoading, setIsLoading] = useState(false);
  const [identification_number, setIdentificationNumber] = useState("");
  const [PhoneNumber, setPhoneNumber] = useState("");
  const [description, setDescription] = useState("");
  const [processPayment, setProcessPayment] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");
  const [recordBanksList, setBanksList] = useState<BanksList[] | null>([]);
  const [claveOTP, setClaveOTP] = useState("");

  const [BankCode, setTypeCurrency] = useState<
    string | number | readonly string[] | undefined
  >("0");

  const [letter, setletter] = useState<string>("V");
  const [letterRif, setLetterRif] = useState<string>("J");
  const [phoneAreaCode, setphoneAreaCode] = useState<string>("");
  const [TokenBA, setTokenBA] = useState("");

  // ============================================================
  // PONER ESTA VARIBLE EN TRUE SI SE QUIERE HACER PRUEBAS
  const [debugVar, setdebugVar] = useState(false);
  // ============================================================

  const handleTypeCurrencyChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setTypeCurrency(valor);
  };

  const handleLetterChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    // console.log("valor Letter");
    // console.log(valor);

    setletter(valor);
  };

  const handlephoneAreaCodeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setphoneAreaCode(valor);
  };

  const handleTokenBAChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setTokenBA(valor);
  };

  const handleIdentificatorNumberChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const valor = event.target.value;
    setIdentificationNumber(valor);
  };

  const handlePhoneNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setPhoneNumber(valor);
  };
  const handleDescriptionChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setDescription(valor);
  };

  const pushButtonRequestOTP = async () => {
    setIsLoading(true);

    let cedulaConcatBA = letter + identification_number;
    let phoneConcat = "58" + phoneAreaCode + PhoneNumber;

    const data_send = {
      cedulaBA: cedulaConcatBA,
      phoneNumberBA: phoneConcat,
    };

    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const token = jwt.sign(data_send, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/pay/BA/request/token/otp`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const res = await JSON.parse(response.data.result);
      // console.log("result");
      // console.log(res);

      if (res.status) {
        setProcessPayment(true);
        setClaveOTP(res.claveOTP);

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

  const pushSendPayment = async () => {
    setIsLoading(true);

    if (BankCode === "0") {
      setErrorMessage("Debe Seleccionar un Código de Banco");
      setIsLoading(false);
      return;
    }
    if (identification_number === "") {
      setErrorMessage("Debe Cargar un Número de Cedula");
      setIsLoading(false);
      return;
    }
    if (phoneAreaCode === "") {
      setErrorMessage("Debe Seleccionar un Código de Area");
      setIsLoading(false);
      return;
    }
    if (phoneAreaCode === "") {
      setErrorMessage("Debe Seleccionar un Código de Area");
      setIsLoading(false);
      return;
    }
    if (PhoneNumber === "") {
      setErrorMessage("Debe Cargar un Número de telefono");
      setIsLoading(false);
      return;
    }
    if (description === "") {
      setErrorMessage("Debe Cargar una Descripcion");
      setIsLoading(false);
      return;
    }
    if (TokenBA === "") {
      setErrorMessage("Debe Cargar Ingresar un Token OTP");
      setIsLoading(false);
      return;
    }

    let phoneConcat = "58" + phoneAreaCode + PhoneNumber;
    let cedulaConcatBA = letter + identification_number;
    const data_send = {
      amount: data.recordDataReceipt.invoice_amount,
      BankCode: BankCode,
      cedulaBA: cedulaConcatBA,
      phoneNumberBA: phoneConcat,
      areaOrigenBA: "09",
      id_receipt_BA: data.recordDataReceipt.invoice_id,
      DescriptionBA: description,
      otp_token: TokenBA,
    };

    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const token = jwt.sign(data_send, `${secretKey}`);

    // try {
    const response = await axios.post(
      `${url}/website/pay/BA/receipt/send`,
      { token },
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    const res = await JSON.parse(response.data.result);
    if (res.status) {
      updateValue({ id: data.recordDataReceipt.invoice_id });
      router.push(`/page/payment/paymentReceipts/record/`);
      setIsLoading(false);
    } else {
      // console.log(res.message);
      setIsLoading(false);
      setErrorMessage(res.message);
      return;
    }
    // } catch (error) {
    //   console.error(error);
    //   setIsLoading(false);
    // }
    setErrorMessage("");
  };

  useEffect(() => {
    // console.log(recordBanksList?.length);
    // console.log(recordBanksList);
    if (isVisible) {
      if (recordBanksList?.length === 0) {
        setIsLoading(true);
        const data_send = {};
        const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
        const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
        const token = jwt.sign(data_send, `${secretKey}`);
        // console.log("ANTES DEL IF recordBanksList");
        // console.log(recordBanksList);
        const fetchBanksList = async () => {
          try {
            const data = {
              taxpayer_id: session.user.taxpayer_id,
              taxpayer_session: session.user.taxpayer_session,
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(
              `${url}/website/pay/BA/Banks/services`,
              { token }
            );
            if (result) {
              setBanksList(result.BanksList);
              setIsLoading(false);
            }
          } catch (error) {
            console.error(error);
            setIsLoading(false);
          }
        };
        fetchBanksList();
      }
    }
    // if (!amount) {
    //   setAmount(data.recordDataReceipt.invoice_amount);
    // }
  }, [data, isVisible]);

  if (!isVisible) return null;

  return (
    <>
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
                setphoneAreaCode("");
                setTokenBA("");
                setIdentificationNumber("");
                setPhoneNumber("");
                setDescription("");
                onClose();
              }}
            >
              X
            </button>

            <div className="container">
              {data.recordDataReceipt.logo_img ? (
                <Image
                  src={`data:image/png;base64,${data.recordDataReceipt.logo_img}`}
                  className="object-contain md:ml-10 ml-1"
                  width={300}
                  height={60}
                  alt="Bancamiga"
                />
              ) : (
                <h4 className="mb-1 text-xs sm:text-2xl md:text-2xl font-bold text-center tracking-tight dark:text-slate-500  text-slate-500">
                  {data.recordDataReceipt.name}
                </h4>
              )}

              <div className="border-t border-gray-300 mt-2 pt-2 mx-0 md:mx-10"></div>

              {/* Cantidad adeudada */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Monto:
                  </label>
                </div>
                <div className="w-1/2 text-center text-xs sm:text-xl md:text-xl text-blue-900">
                  <b>{data.recordDataReceipt.invoice_amount} Bs</b>
                </div>
              </div>
              {/* Tipo de moneda */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Código de Banco:
                  </label>
                </div>
                <div className="w-2/3 text-right">
                  <select
                    className="w-full text-xs sm:text-base md:text-base colorInput bg-opacity-30 placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                    name={"BankCode"}
                    value={BankCode}
                    onChange={handleTypeCurrencyChange}
                  >
                    <option selected value="0">
                      Select
                    </option>
                    {recordBanksList?.map((option, index) => (
                      <option key={index} value={option.code}>
                        {option.name}
                      </option>
                    ))}
                  </select>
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
                  <div className="w-2/3 sm:w-20 md:w-20">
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
              {/* Número de telefono */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Número de Telefono:
                  </label>
                </div>
                <div className="w-2/3 flex justify-between">
                  <div className="sm:w-32 md:w-32">
                    <select
                      className="w-14 h-6 sm:h-9 md:h-9 sm:w-full md:w-full text-xs sm:text-xl md:text-xl colorInput bg-opacity-30 placeholder:text-gray-400 pl-1 pt-1 pb-1 px-1 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                      name={"phoneAreaCode"}
                      value={phoneAreaCode}
                      onChange={handlephoneAreaCodeChange}
                    >
                      <option value="424">0424</option>
                      <option value="414">0414</option>
                      <option value="426">0426</option>
                      <option value="416">0416</option>
                      <option value="412">0412</option>
                      <option value="422">0422</option>
                    </select>
                  </div>
                  <div>
                    <input
                      className="w-full text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4  py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  text-blue-900"
                      type={"string"}
                      name="phone_number"
                      value={PhoneNumber}
                      onChange={handlePhoneNumberChange}
                      readOnly={false}
                      required={true}
                      placeholder="E.J: 352XXXX"
                      maxLength={7}
                    />
                  </div>
                </div>
              </div>
              {/* Descripcion */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Descripción:
                  </label>
                </div>
                <div className="w-2/3">
                  <input
                    className={`w-full text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900 `}
                    type={"string"}
                    name={"description"}
                    value={description}
                    onChange={handleDescriptionChange}
                    readOnly={false}
                    required={true}
                  />
                </div>
              </div>
              {!processPayment && debugVar && (
                <div>
                  <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
                  <div className=" px-4 py-3 rounded-xl relative mb-7 text-center">
                    <button
                      type="button"
                      className="bg-blue-500 text-xs sm:text-xl md:text-xl text-white font-bold py-2 px-2 rounded-2xl ml-0 mt-3 text-center"
                      onClick={pushButtonRequestOTP}
                    >
                      Solicitar Clave OTP
                    </button>
                  </div>
                </div>
              )}
              {/* Token OTP */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Token:
                  </label>
                </div>
                <div className="w-2/3">
                  <input
                    className={`w-full text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  text-blue-900`}
                    type={"string"}
                    name={"TokenBA"}
                    value={TokenBA}
                    onChange={handleTokenBAChange}
                    readOnly={false}
                    required={true}
                  />
                </div>
              </div>
              {processPayment && debugVar && (
                <div>
                  <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
                  <div
                    className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl relative mb-7 text-center"
                    role="alert"
                  >
                    <span className="block sm:inline text-center text-2xl">
                      Ingrese la Clave OTP: {claveOTP}
                    </span>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
              <div className="w-full text-center">
                {errorMessage && (
                  <div className="text-red-600 text-xs sm:text-xl md:text-xl text-center mb-4 font-montserrat">
                    {errorMessage}
                  </div>
                )}

                <button
                  type="button"
                  className="bg-green-700 text-xs sm:text-xl md:text-xl text-white font-bold py-2 px-2 rounded-2xl ml-0 mt-3"
                  onClick={pushSendPayment}
                >
                  Enviar Pago
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalMethodsBancoActivo;
