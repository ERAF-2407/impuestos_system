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
import { options } from "@/types/image";
import UploadImage from "@/app/components/img/ImagesUpload";

interface ModalTransferMethodsProps {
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

interface fileSend {
  filename: string;
  mimetype: string;
  base64: unknown;
}
const ModalTransferMethods: React.FC<ModalTransferMethodsProps> = ({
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
  const [referenceNumber, setReferenceNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [lastPaymentDate, setLastPaymentDate] = useState("");
  const [isOpenSend, setIsOpen] = useState(true);
  const [showModalSend, setShowModalSend] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [file, setFile] = useState<fileSend | null>(null);
  const [Banks, setBank] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [options, setOptions] = useState<options>({
    required_proof_payment: false,
    show_proof_payment: false,
  });
  const [thereFile, setThereFile] = useState<boolean>(false);
  const handlePaymentDateChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLastPaymentDate(event.target.value);
  };
  const handleBankChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setBank(valor);
  };
  const handleReferenceChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setReferenceNumber(valor);
  };
  const handleAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setAmount(valor);
  };
  const handleModalSend = () => {
    setShowModalSend(!showModalSend);
  };

  const pushButtonSend = async () => {
    // Verifica si todos los campos están llenos
    if (amount != data.recordDataReceipt.invoice_amount) {
      setErrorMessage(" LAS CANTIDADES NO COINCIDEN. ");
      return;
    }
    if (!referenceNumber || !lastPaymentDate || !Banks) {
      setErrorMessage("VERIFIQUE TODOS LOS DATOS");
      return;
    }
    if (options.required_proof_payment && !thereFile) {
      setErrorMessage("Estimado contribuyente, Debe cargar el comprobante de pago.");
      return;
    }
    setErrorMessage("");
    handleModalSend();
    // setRecordId(dataItem.id)
    setShowModalSend(true);
  };

  const handleDeclare = async () => {
    setIsLoading(true);
    const data_send = {
      // data,
      user_id: session.user.user_id,
      banks_account: Banks,
      invoice_id: data.recordDataReceipt.invoice_id,
      amount: amount,
      payment_date: lastPaymentDate,
      reference_number: referenceNumber,
      taxpayer_session: session.user.taxpayer_session,
      file: file ? file : null,
    };

    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const token = jwt.sign(data_send, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/pay/receipt/send`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const res = await JSON.parse(response.data.result);
      if (res.status) {
        // router.push("/page/payment/pendingPayment");
        location.reload();
        setIsLoading(false);
      } else {
        // console.log(res.error);
        alert(res.error);
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!amount) {
      setAmount(data.recordDataReceipt.invoice_amount);
    }

    if (data) {
      setOptions({
        required_proof_payment: data.recordDataReceipt.required_proof_payment,
        show_proof_payment: data.recordDataReceipt.show_proof_payment,
      });
    }
  }, [data]);
  if (!isVisible) return null;

  return (
    <>
      {/* <form onSubmit={paymentSendSubmit}> */}
      {isLoading && <Carga />}
      <div className="dialog-container">
        <div className="modal rounded-xl w-2/2 mx-1.5 sm:mx-auto md:mx-auto">
          <div
            id="modal_methods_transfer"
            className="p-6 bg-opacity-60 modal_declaration border round-modal shadow-2xl dark:border-bg-gray-900 relative"
          >
            <button
              className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => {
                setAmount("");
                setReferenceNumber("");
                setBank("");
                setLastPaymentDate("");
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
                  width={200}
                  height={60}
                  alt="Bancamiga"
                />
              ) : (
                <h4 className="mb-1 sm:text-2xl md:text-2xl  text-sm font-bold text-center tracking-tight dark:text-slate-500 text-blue-900 ">
                  {data.recordDataReceipt.name}
                </h4>
              )}

              <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>

              <div
                className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-xl relative mb-7"
                role="alert"
              >
                <span className="block sm:inline text-xs sm:text-base md:text-base">
                  El monto depositado debe ser igual al monto adeudado en el
                  recibo.
                </span>
              </div>
              {isOpenSend && (
                <Modal
                  isVisible={showModalSend}
                  onDeclare={handleDeclare} // Pasa la función aquí
                  isFunction={true}
                  onClose={() => setShowModalSend(false)}
                />
              )}
              {/* Cantidad adeudada */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs md:text-xl sm:text font-montserrat">
                    Cantidad adeudada:
                  </label>
                </div>
                <div className="w-1/2 text-right text-xs md:text-xl sm:text text-blue-900">
                  <b>{data.recordDataReceipt.invoice_amount} Bs</b>
                </div>
              </div>
              {/* Monto Pagado */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs md:text-xl sm:text font-montserrat">
                    Monto Pagado:
                  </label>
                </div>
                <div className="w-2/3 text-right ">
                  <input
                    className={`w-full text-xs md:text-xl sm:text  text-blue-900 colorInput placeholder:text-gray-400 pl-2 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  `}
                    type={"string"}
                    name={"amount"}
                    value={amount}
                    onChange={handleAmountChange}
                    readOnly={false}
                    required={true}
                  />
                </div>
              </div>
              {/* Número de referencia */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs md:text-xl sm:text font-montserrat">
                    Número de referencia:
                  </label>
                </div>
                <div className="w-2/3">
                  <input
                    className={`w-full text-xs md:text-xl sm:text colorInput text-blue-900 placeholder:text-gray-400 pl-2 sm:pl-10 md:pl-10   pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  `}
                    type={"string"}
                    name={"reference_number"}
                    value={referenceNumber}
                    onChange={handleReferenceChange}
                    readOnly={false}
                    required={true}
                  />
                </div>
              </div>
              {/* Última Fecha de Pago */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs md:text-xl sm:text font-montserrat">
                    Última Fecha de Pago:
                  </label>
                </div>

                <div className="w-2/3">
                  <input
                    className={`w-40 sm:w-full md:w-full text-xs md:text-xl sm:text colorInput text-blue-900 placeholder:text-gray-400 pl-2 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  `}
                    type={"date"}
                    name={"payment_date"}
                    value={lastPaymentDate}
                    onKeyDown={(e) => e.preventDefault()} // <- Bloquea la escritura
                    onChange={(e) => {
                      const selectedDate = e.target.value;
                      const today = new Date().toISOString().split("T")[0];
                      const minDate = new Date("1930-01-01")
                        .toISOString()
                        .split("T")[0];

                      if (!selectedDate.trim()) {
                        setErrorMessage("Debe seleccionar una fecha.");
                        setLastPaymentDate(""); // Resetear el valor
                      } else if (selectedDate < minDate) {
                        setErrorMessage(
                          "La fecha de expedición no puede ser menor al año 1930.",
                        );
                        setLastPaymentDate(""); // Resetear el valor
                      } else if (selectedDate > today) {
                        setErrorMessage(
                          "La fecha de expedición no puede ser mayor al día de hoy.",
                        );
                        setLastPaymentDate(""); // Resetear el valor
                      } else {
                        setErrorMessage(""); // Limpiar el mensaje de error
                        setLastPaymentDate(selectedDate); // Actualizar el estado con la fecha seleccionada
                      }
                    }}
                    // onChange={(e) => {
                    //   const selectedDate = e.target.value;
                    //   const today = new Date().toISOString().split("T")[0];

                    //   if (selectedDate <= today) {
                    //     handlePaymentDateChange(e);
                    //   } else {
                    //     handlePaymentDateChange({
                    //       ...e,
                    //       target: { ...e.target, value: lastPaymentDate },
                    //     });
                    //   }
                    // }}
                    onBlur={handlePaymentDateChange}
                    readOnly={false}
                    required={true}
                  />
                </div>
              </div>
              {/* Banco */}
              <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                <div className="w-1/2 text-left pr-5">
                  <label className="text-blue-900 text-xs md:text-xl sm:text font-montserrat">
                    Banco:
                  </label>
                </div>
                <div className="w-2/3 text-right ">
                  <select
                    className="w-full text-xs md:text-xl sm:text colorInput bg-opacity-30 placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                    name={"Banks"}
                    value={Banks}
                    onChange={handleBankChange}
                  >
                    <option value="" disabled>
                      Seleccione
                    </option>
                    {data.recordDataReceipt.banks.map((option: any) => (
                      <option key={option.id} value={option.id}>
                        {option.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {options.show_proof_payment && (
                <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-10">
                  <div className="w-1/2 text-left pr-5">
                    <label className="text-blue-900 text-xs md:text-xl sm:text font-montserrat">
                      Comprobante:
                    </label>
                  </div>
                  <div className="w-2/3 text-right ">
                    <UploadImage
                      setFile={setFile}
                      setThereFile={setThereFile}
                    />
                  </div>
                </div>
              )}

              <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
              <div className="w-full text-center">
                {errorMessage && (
                  <div className="text-red-600 text-xs md:text-xl sm:text-xl text-center mb-4 font-montserrat">
                    {errorMessage}
                  </div>
                )}
                <button
                  type="button"
                  className="bg-green-700 text-xs md:text-xl sm:text-xl text-white font-bold py-2 px-4 rounded-2xl ml-0 mt-3"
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

export default ModalTransferMethods;
