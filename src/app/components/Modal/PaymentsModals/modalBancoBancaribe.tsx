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
  onDeclare?: () => void;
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

interface Bank {
  code: string;
  name: string;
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

  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  // Estados existentes
  const [isLoading, setIsLoading] = useState(false);
  const [identification_number, setIdentificationNumber] = useState("");
  const [PhoneNumber, setPhoneNumber] = useState("");
  const [description, setDescription] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [sendToken, setSendToken] = useState("");
  const [letter, setletter] = useState<string>("V");
  const [codeNumber, setCodeNumber] = useState<string>("0424");
  // Nuevos estados para el selector de bancos BAC
  const [banks, setBanks] = useState<Bank[]>([]);
  const [selectedBank, setSelectedBank] = useState("");
  const [bankError, setBankError] = useState("");

  // Función para cargar los bancos de BAC
  const fetchBACBanks = async () => {
    if (banks.length === 0) {
      try {
        setIsLoading(true);
        setBankError("");

        // const token = await getBACOAuthToken();

        const response = await fetchData(
          `${url}/website/pay/BAC/Banks/services`,
          {}
        );

        // Agregar logs para depuración
        // console.log("Respuesta completa de la API:", response);

        if (!response.status) {
          setIsLoading(false);
          throw new Error("Estructura de respuesta inesperada");
        }

        const bancos = response.message;
        const listaClean = bancos.map((banco: any) => ({
          code: banco.code,
          name: banco.name,
        }));

        if (listaClean.length === 0) {
          setIsLoading(false);
          throw new Error("No se encontraron bancos disponibles");
        }

        setBanks(listaClean);
      } catch (err) {
        setIsLoading(false);
        console.error("Error detallado:", err);
        setBankError("Error al cargar la lista de bancos. Intente nuevamente.");

        // Intentar nuevamente después de 5 segundos
        setTimeout(() => {
          fetchBACBanks();
        }, 5000);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Cargar bancos al montar el componente
  useEffect(() => {
    if (isVisible) {
      fetchBACBanks();
    }
  }, [isVisible]);

  // Manejadores existentes...
  const handleSelectedBankChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSelectedBank(event.target.value);
  };

  const handleCodeNumberChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setCodeNumber(event.target.value);
  };
  const handleLetterChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setletter(event.target.value);
  };

  const handleIdentificatorNumberChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setIdentificationNumber(event.target.value);
  };

  const handlePhoneNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPhoneNumber(event.target.value);
  };

  const handleDescriptionChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDescription(event.target.value);
  };

  const handleTokenTransactionChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setSendToken(event.target.value);
  };

  const pushButtonSend = async () => {
    if (!selectedBank) {
      setErrorMessage("Por favor seleccione un banco");
      return;
    }
    if (!identification_number) {
      setErrorMessage("Por favor introduzca su número de identificación");
      return;
    }
    if (!PhoneNumber) {
      setErrorMessage("Por favor introduzca su número");
      return;
    } else if (!/^\d+$/.test(PhoneNumber)) {
      // <-- Validación para solo números
      setErrorMessage("El teléfono solo debe contener número ");
      return;
    }
    if (!description) {
      setErrorMessage("Por favor introduzca una descripción");
      return;
    }
    if (!sendToken) {
      setErrorMessage("Por favor introduzca el Token");
      return;
    }
    setIsLoading(true);

    const data_send = {
      amount: data.recordDataReceipt.invoice_amount,
      BankCode: selectedBank,
      cedulaBAC: letter + identification_number,
      phoneNumberBAC: codeNumber + PhoneNumber,
      id_receipt_BAC: data.recordDataReceipt.invoice_id,
      DescriptionBAC: description,
      otp_token: sendToken,
    };

    try {
      const token = jwt.sign(data_send, `${secretKey}`);
      const response = await fetchData(`${url}/website/pay/BAC/receipt/send`, {
        token,
      });

      // console.log(response);
      if (response.status) {
        setErrorMessage("");
        location.reload();
      } else {
        setErrorMessage(response.message);
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("Error al procesar la solicitud");
    } finally {
      setIsLoading(false);
    }
  };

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
                setSelectedBank("");
                setIdentificationNumber("");
                setPhoneNumber("");
                setDescription("");
                setSendToken("");
                onClose();
              }}
            >
              X
            </button>

            <div className="container">
              {data.recordDataReceipt.logo_img ? (
                <Image
                  src={`data:image/png;base64,${data.recordDataReceipt.logo_img}`}
                  className="object-contain md:ml-8 ml-0 "
                  width={290}
                  height={60}
                  alt="IPG"
                />
              ) : (
                <h4 className="mb-1 text-sm sm:text-2xl md:text-2xl font-bold text-center tracking-tight dark:text-slate-500 text-slate-500 ">
                  {/* BANCARIBE C2P */}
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
                    name={"selected_Bank"}
                    value={selectedBank}
                    onChange={handleSelectedBankChange}
                  >
                    {/* <option value="" disabled>
                      Seleccione
                    </option> */}
                    <option
                      value="0"
                      className="text-xs sm:text-base md:text-base"
                    >
                      Selecione un Banco
                    </option>
                    {banks?.map((option, index) => (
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
                      className="w-14 h-6 sm:h-9 md:h-9 sm:w-full md:w-full text-xs sm:text-xl md:text-xl colorInput bg-opacity-30 placeholder:text-gray-400 pl-1 pt-1 pb-1 px-2 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                      name={"letter"}
                      value={letter}
                      onChange={handleLetterChange}
                    >
                      <option value="V">V</option>
                      <option value="E">E</option>
                      <option value="P">P</option>
                    </select>
                  </div>
                  <div>
                    <input
                      className="w-full h-6 sm:h-9 md:h-9 text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-2 py-2 rounded-3xl focus:outline-none text-blue-900 focus:border-indigo-500 font-medium"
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
              {/* Número de Telefono */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                    Número de Telefono:
                  </label>
                </div>
                <div className="sm:w-32 md:w-32  ">
                  <select
                    className="w-14 h-6 sm:h-9 md:h-9 sm:w-full md:w-full text-xs sm:text-xl md:text-xl colorInput bg-opacity-30 placeholder:text-gray-400 pl-1 pt-1 pb-1 px-1 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                    name={"codeNumber"}
                    value={codeNumber}
                    onChange={handleCodeNumberChange}
                  >
                    <option value="0424">0424</option>
                    <option value="0414">0414</option>
                    <option value="0426">0426</option>
                    <option value="0416">0416</option>
                    <option value="0412">0412</option>
                    <option value="0422">0422</option>
                  </select>
                </div>
                <div className="w-1/2">
                  <input
                    className={`w-full text-xs sm:text-xl md:text-xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4  py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  text-blue-900`}
                    type={"string"}
                    name={"phone_number"}
                    value={PhoneNumber}
                    onChange={handlePhoneNumberChange}
                    readOnly={false}
                    required={true}
                    placeholder="E.J: 123XXXX"
                    maxLength={7}
                  />
                </div>
              </div>
              {/* Número de Telefono */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900  text-xs sm:text-xl md:text-xl font-montserrat">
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

              {/* {processPayment && ( */}
              <div>
                {/* <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
                  <div
                    className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl relative mb-7 text-center"
                    role="alert"
                  >
                    <span className="block sm:inline text-center text-2xl">
                      Ingrese el Token que le fue enviado a su correo.
                    </span>
                  </div> */}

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
                      name={"sendToken"}
                      value={sendToken}
                      onChange={handleTokenTransactionChange}
                      readOnly={false}
                      required={true}
                    />
                  </div>
                </div>
              </div>
              {/* )} */}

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
                  onClick={pushButtonSend}
                >
                  Enviar
                </button>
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
