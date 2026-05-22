import React, { ChangeEvent, useState } from "react";

import jwt from "jsonwebtoken";
import axios from "axios";

interface ModalSuspendLicenseEconomicActivityProps {
  isVisible: boolean;
  onClose: () => void;
  id: number;
  route: string;
}

const convertArrayBufferToBase64 = (arrayBuffer: ArrayBuffer | null) => {
  if (arrayBuffer === null) return null;

  const base64String = Buffer.from(arrayBuffer).toString("base64");

  return base64String;
};

const convertFileToBase64 = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function (e) {
      const target = e.target as FileReader;
      if (target && target.result) {
        const binaryArrayBuffer = target.result;
        const base64 = convertArrayBufferToBase64(
          binaryArrayBuffer as ArrayBuffer
        );
        resolve(base64 !== null ? base64 : "");
      } else {
        resolve("");
      }
    };
    reader.onerror = function (error) {
      reject(error);
    };
    reader.readAsArrayBuffer(file);
  });
};

const ModalSuspendLicenseEconomicActivity: React.FC<
  ModalSuspendLicenseEconomicActivityProps
> = ({ isVisible, onClose, id, route }) => {
  const [isLoading, setIsLoading] = useState(false);

  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [suspendLicenseError, setSuspendLicenseError] = useState("");
  const [limitDateError, setLimitDateError] = useState("");
  const [fileError, setFileError] = useState("");
  const [reasonCancelError, setReasonCancelError] = useState("");

  const [suspendLicense, setSuspendLicense] = useState("");
  const [limitDate, setLimitDate] = useState("");
  const [file, setFile] = useState<File | null>(null);

  if (!isVisible) return null;

  const fetchData = async (url: any, data: any) => {
    setIsLoading(true);
    try {
      const response = await axios.post(url, data, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.data.result) {
        setIsLoading(false);
        return JSON.parse(response.data.result);
      }
    } catch (error) {
      // console.error("Error fetching data:", error);
      setIsLoading(false);
      return null;
    }
    setIsLoading(false);
  };

  const handleReasonSuspend = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const valor = event.target.value;
    setSuspendLicense(valor);

    if (valor.trim()) {
      setSuspendLicenseError("");
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError("");
    const selectedFile = e.target.files && e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleAddSuspendLicense = async () => {
    if (!suspendLicense.trim()) {
      setSuspendLicenseError("Debe redactar una exposición de motivos.");
      return;
    }
    setSuspendLicenseError("");

    if (!file) {
      setFileError("Debe cargar una imagen.");
      return;
    }
    setFileError("");

    if (!limitDate.trim()) {
      setLimitDateError("Debe cargar una Fecha Límite de Suspensión.");
      return;
    }
    setLimitDateError("");
    setIsLoading(true);

    const data = {
      patent_id: id,
      reason_suspend: suspendLicense,
      susp_limit_date: limitDate,
      filename: file.name,
      filetype: file.type,
      binary: await convertFileToBase64(file),
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(`${url}${route}`, { token });
    if (result.status) {
      setReasonCancelError("");
      onClose(); // Cierra el modal después de intentar agregar
      window.location.reload();
    } else {
      setReasonCancelError(result.error);
    }
  };

  const handleDateChange = (date: string) => {
    setLimitDate(date);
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
        <div className="modal rounded-4xl -mt-10 sm:-mt-0 md:-mt-0">
          <div
            id="modal_declaration"
            className="max-w-lg px-2 sm:px-10 md:px-10 py-2 sm:py-4 md:py-4 bg-opacity-60 border rounded-xl shadow-2xl text-center dark:border-bg-gray-700 relative"
          >
            <button
              className="absolute top-0 right-0 m-2 bg-transparent text-blue-900 font-bold py-1 px-3 round-modals focus:outline-none hover:bg-red-700 hover:text-white-fff"
              onClick={onClose}
            >
              X
            </button>
            <h5 className="mt-2 mb-2 md:text-2xl sm:text-xl text-sm font-bold text-center tracking-tight dark:text-blue-900 text-blue-900">
              Suspender Licencia
            </h5>
            <div className="border-t border-gray-300 mt-2 pt-1"></div>

            <div>
              <label className="dark:text-blue-900 text-blue-900 font-montserrat text-center md:text-2xl sm:text-xl text-sm">
                Exposición de motivos
              </label>
              <div className="border-t border-gray-300 mt-2 pt-1"></div>

              <textarea
                className="flex p-2.5 md:text-2xl sm:text-xl text-sm mb-8 mx-auto colorInput bg-opacity-30 bg-stone-400 mt-2 placeholder:text-gray-400 md:w-full rounded-sm focus:outline-4 focus:outline-blue-900 font-medium text-blue-900 h-[14rem] w-[19rem] resize-none"
                maxLength={1000}
                // style={{ height: "15rem", width: "26rem", resize: "none" }}
                onChange={handleReasonSuspend}
                placeholder="Redacte aquí su exposición de motivos"
              ></textarea>
              {suspendLicenseError && (
                <p className="text-red-600 flex justify-center mb-2">
                  {suspendLicenseError}
                </p>
              )}
              <div className="border-t border-gray-300 -mt-5 pt-1"></div>
              <div className="flex flex-col ml-5">
                <label className="text-blue-900 md:text-xl sm:text-sm text-xs flex text-start font-montserrat">
                  Imagen
                </label>
                <div className="flex items-center justify-center mt-2 w-full">
                  <label className="flex flex-col items-center rounded-full justify-center w-60 h-12 border-gray-400 border cursor-pointer dark:bg-stone-200 dark:border-gray-600 bg-slate-50 mb-5">
                    <input
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <p className="md:text-xl sm:text-sm text-xs m-1 text-justify text-blue-900 dark:text-blue-900 text-truncate">
                      {file ? file.name : "Click para subir archivo"}
                    </p>
                  </label>
                </div>
                {fileError && (
                  <p className="text-red-600 flex justify-center mb-2">
                    {fileError}
                  </p>
                )}
              </div>
              <div className="flex flex-col ml-5">
                <label className="text-blue-900 md:text-xl sm:text-sm text-xs flex text-start font-montserrat">
                  Fecha Límite de Suspensión
                </label>
                <div className="flex items-center justify-center mt-2 w-full">
                  <input
                    type="date"
                    value={limitDate || ""}
                    onChange={(e) => {
                      const today = new Date().toISOString().split("T")[0];
                      if (e.target.value <= today) {
                        setLimitDateError(
                          "La Fecha Límite de Suspensión no puede ser menor ni igual al día de hoy."
                        );
                        setLimitDate("");
                      } else {
                        setLimitDateError("");
                        handleDateChange(e.target.value);
                      }
                    }}
                    className="flex flex-col items-center rounded-full justify-center w-60 h-12 border-gray-400 border cursor-pointer text-xs md:text-xl sm:text-sm dark:bg-stone-200 dark:border-gray-600 text-blue-900 dark:text-blue-900 bg-slate-50 mb-5"
                  />
                </div>
                {limitDateError && (
                  <p className="text-red-600 flex justify-center mb-2">
                    {limitDateError}
                  </p>
                )}
              </div>
              {reasonCancelError && (
                <p className="text-red-600 flex justify-center m-2">
                  {reasonCancelError}
                </p>
              )}

              <button
                className="bg-red-500 md:text-xl sm:text-sm text-xs hover:text-white-fff text-white font-bold py-2 px-4 rounded-3xl ml-0"
                type="button"
                onClick={handleAddSuspendLicense}
              >
                Enviar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalSuspendLicenseEconomicActivity;
