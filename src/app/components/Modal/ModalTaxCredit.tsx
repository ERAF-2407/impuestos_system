import React, { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import Carga from "../Carga";
import Modal from "./Modal";
import fetchData from "../FetchData";
import jwt from "jsonwebtoken";
import { options } from "@/types/image";
import UploadImage from "@/app/components/img/ImagesUpload";

type Bank = {
  id: number;
  name: string;
};

interface ModalTaxCreditProps {
  isVisible: boolean;
  onClose: () => void;
  taxpayerId: number;
}
interface fileSend {
  filename: string;
  mimetype: string;
  base64: unknown;
}
const ModalTaxCredit: React.FC<ModalTaxCreditProps> = ({
  isVisible,
  onClose,
  taxpayerId,
}) => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

  const [file, setFile] = useState<fileSend | null>(null);
  const [options, setOptions] = useState<options>({
    required_proof_payment: false,
    show_proof_payment: false,
  });

  const [thereFile, setThereFile] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [date, setDate] = useState("");
  const [dateError, setDateError] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [referenceNumberError, setReferenceNumberError] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [amountPaidError, setAmountPaidError] = useState("");

  const [bank, setBank] = useState("");
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankError, setBankError] = useState("");

  const [error, setError] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const handleDateChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value.toUpperCase();
    setDate(valor);
    if (valor.trim()) {
      setDateError("");
    }
  };

  const handleReferenceNumberChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const valor = event.target.value;

    const numero = parseFloat(valor);

    if (valor.trim()) {
      setReferenceNumber(valor);
      setReferenceNumberError("");
      return;
    }

    // // Validar que sea un número y mayor que cero
    // if (isNaN(numero) || numero <= 0) {
    //   setReferenceNumberError("El monto debe ser mayor que cero");
    // } else {
    //   setReferenceNumberError(""); // Limpiar error si es válido
    // }

    // Actualizar el estado (incluso si es inválido para feedback visual)
    setReferenceNumber(valor);
  };

  const handleAmountPaidChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;

    const numero = parseFloat(valor);

    // Si el campo está vacío, limpia el error (para permitir borrado)
    if (valor.trim() === "") {
      setAmountPaid(valor);
      setAmountPaidError("");
      return;
    }

    // Validar que sea un número y mayor que cero
    if (isNaN(numero) || numero <= 0) {
      setAmountPaidError("El monto debe ser mayor que cero");
    } else {
      setAmountPaidError(""); // Limpiar error si es válido
    }

    // Actualizar el estado (incluso si es inválido para feedback visual)
    setAmountPaid(valor);
  };

  const handleBankChange = async (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setBank(valor);
  };

  useEffect(() => {
    const fetchBanks = async () => {
      const result = await fetchData(
        `${url}/website/taxpayer/credit/search/bank`,
        {},
      );
      if (result) {
        setBanks(result.banks);
        setOptions(result.file_payment);
      }
    };
    fetchBanks();
  }, [url]);

  const handleModal = () => {
    setShowModal(!showModal);
    // location.reload();
  };

  const createTaxCredit = async () => {
    setIsLoading(true);
    setError("");

    const data = {
      taxpayer_id: taxpayerId,
      payment_date: date,
      reference_number: referenceNumber,
      amount_deposited: amountPaid,
      bank_account: bank,
      file: file ? file : null,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(`${url}/website/taxpayer/credit/create`, {
      token,
    });
    if (result.status) {
      setShowModal(true);
      location.reload();
    } else {
      setShowModal(false);
      setError(result.error);
    }
    setIsLoading(false);
  };

  // useEffect(() => {
  //   if (data) {
  //     setOptions({
  //       required_proof_payment: data.recordDataReceipt.required_proof_payment,
  //       show_proof_payment: data.recordDataReceipt.show_proof_payment,
  //     });
  //   }
  // }, [data]);
  if (!isVisible) return null;

  return (
    <>
      {isLoading && <Carga />}
      <div
        className="
  flex justify-center items-center
  h-screen fixed top-0 left-0 w-full
  bg-gray-100 bg-opacity-30 backdrop-blur-sm
  z-[1000]
  px-4 py-8
"
      >
        <div className="modal rounded-sm ">
          <div
            id="modal_documents"
            className="p-6 bg-opacity-60 modal_declaration border round-modal shadow-2xl dark:border-bg-gray-900 relative"
          >
            <button
              className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => {
                setDate("");
                setReferenceNumber("");
                setAmountPaid("");
                setBank("");
                onClose();
              }}
            >
              X
            </button>

            <div className="container">
              <h4 className="mb-1 sm:text-2xl md:text-2xl text-sm font-bold text-center tracking-tight dark:text-slate-500 text-slate-500 ">
                Crédito fiscal
                <div className="border-t border-gray-300 mt-2 pt-2 mx-1 sm:mx-10 md:mx-10"></div>
              </h4>

              <div className="sm:mx-2 md:mx-28 mx-2  ">
                {renderInput({
                  label: "Fecha de pago",
                  name: "date",
                  value: date,

                  onChange: (e) => {
                    const selectedDate = new Date(e.target.value);
                    const today = new Date();

                    // Verificar si la fecha seleccionada es igual o menor a hoy
                    if (selectedDate <= today) {
                      handleDateChange(e);
                    } else {
                      // Si la fecha es mayor a hoy, resetear el valor al valor actual
                      setDateError(
                        "Por favor, ingrese una fecha igual o menor a la del día de hoy.",
                      );
                    }
                  },

                  onKeyDown: (e) => {
                    e.preventDefault(); // Bloquea cualquier entrada manual
                  },
                  onBlur: handleDateChange,
                  readOnly: false,
                  type: "date",
                  uppercase: false,
                  required: true,
                  error: dateError,
                })}
                {/* {dateError && (
                  <p className="text-red-600 flex justify-center ml-20 ">
                    {dateError}
                  </p>
                )} */}

                {renderInput({
                  label: "Número de referencia",
                  name: "ReferenceNumber",
                  value: referenceNumber,
                  readOnly: false,
                  onChange: handleReferenceNumberChange,
                  type: "text",
                  uppercase: false,
                  required: true,
                  placeholder: "123456789",
                  error: referenceNumberError,
                })}
                {/* {referenceNumberError && (
                  <p className="text-red-600 flex justify-center ml-20 ">
                    {referenceNumberError}
                  </p>
                )} */}
                {renderInput({
                  label: "Monto pagado",
                  name: "AmountPaid",
                  value: amountPaid,
                  readOnly: false,
                  onChange: handleAmountPaidChange,
                  type: "number",
                  uppercase: false,
                  required: true,
                  placeholder: "20.00",
                  error: amountPaidError,
                })}
                {/* {amountPaidError && (
                  <p className="text-red-600 flex justify-center ml-20 ">
                    {amountPaidError}
                  </p>
                )} */}

                {renderSelect({
                  label: "Banco",
                  name: "bank",
                  value: bank,
                  onChange: handleBankChange,
                  options: banks,
                  // disabled: !showEdit,
                  required: true,
                  error: bankError,
                })}
                {/* {bankError && (
                  <p className="text-red-600 flex justify-center ml-20 ">
                    {bankError}
                  </p>
                )} */}
                {options.show_proof_payment && (
                  <div className="flex justify-between mb-2 px-1 sm:px-10 md:px-0">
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
                {errorMessage && (
                  <div className="text-red-600 text-xs md:text-xl sm:text-xl text-center mb-4 font-montserrat">
                    {errorMessage}
                  </div>
                )}
              </div>
              <div className="border-t border-gray-300 mt-2 pt-2 mx-1 sm:mx-10 md:mx-10"></div>
              <Modal
                isVisible={showModal}
                onClose={() => setShowModal(false)}
                onDeclare={createTaxCredit}
                isFunction={true}
              />
              {error && (
                <p className="text-red-600 flex justify-center sm:ml-20 md:ml-20 text-xs sm:text-lg md:text-base ">
                  {error}
                </p>
              )}
              <div className="flex justify-center mx-24 mt-10">
                <button
                  type="button"
                  className="bg-red-500 opacity-80 hover:opacity-100 text-white sm:text-xl md:text-xl text-xs font-bold py-2 px-4 rounded-3xl"
                  onClick={(event) => {
                    event.preventDefault();
                    if (typeof date !== "string" || !date.trim()) {
                      setDateError("Debe añadir la Fecha de pago.");
                      return;
                    }
                    setDateError("");

                    if (!referenceNumber) {
                      setReferenceNumberError(
                        "Debe añadir Número de referencia.",
                      );
                      return;
                    }
                    // const numericRefence = parseFloat(referenceNumber);
                    // if (isNaN(numericRefence) || numericRefence <= 0) {
                    //   setReferenceNumberError(
                    //     "El monto debe ser mayor que cero."
                    //   );
                    //   return;
                    // }
                    setReferenceNumberError("");

                    if (!amountPaid) {
                      setAmountPaidError("Debe añadir el Monto pagado.");
                      return;
                    }
                    const numericAmount = parseFloat(amountPaid);
                    if (isNaN(numericAmount) || numericAmount <= 0) {
                      setAmountPaidError("El monto debe ser mayor que cero.");
                      return;
                    }
                    setAmountPaidError("");

                    if (!bank) {
                      setBankError("Debe seleccionar el Banco.");
                      return;
                    }
                    setBankError("");
                    if (options.required_proof_payment && !thereFile) {
                      setErrorMessage("Estimado contribuyente, Debe cargar el comprobante de pago.");
                      return;
                    }
                    setErrorMessage("");
                    handleModal();
                    // createTaxCredit();
                  }}
                >
                  Enviar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalTaxCredit;
