"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";
import jwt from "jsonwebtoken";
import LoadingOverlay from "../Loader";
import Carga from "../Carga";

interface ModalPrintPatentProps {
  isVisible: boolean;
  onClose: () => void;
  id: number;
  routePrint: string;
  routeValidate: string;
  userId: number;
}

const ModalPrintPatent: React.FC<ModalPrintPatentProps> = ({
  isVisible,
  onClose,
  id,
  routeValidate,
  routePrint,
  userId,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [msj, setMsj] = useState("");
  const [validate, setValidate] = useState(false);
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;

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

  const handleDownloadPdf = () => {
    const data = {
      record_id: id,
      user: userId,
    };

    const token = jwt.sign(data, `${secretKey}`);

    var downloadUrl = `${url}${routePrint}/${token}`;
    var link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank"; // Abre el enlace en una nueva pestaña
    document.body.appendChild(link);
    link.click();
    // Elimina el enlace del DOM después de la descarga
    document.body.removeChild(link);
    onClose(); // Cierra el modal después de intentar agregar
  };

  const handlePrint = async () => {
    setIsLoading(true);
    const data = {
      patent_id: id,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(`${url}${routeValidate}`, { token });
    if (result.status) {
      setMsj(result.msj);
      setValidate(true);
    } else {
      setMsj(result.msj);
    }
  };

  useEffect(() => {
    if (isVisible) {
      handlePrint();
    }
  }, [isVisible]);

  if (!isVisible) return null;

  if (msj === "") {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50 ">
        <Carga />
      </div>
    );
  }
  return (
    <>
      <div className="flex justify-center items-center h-screen fixed top-0 left-0 w-full bg-gray-100 bg-opacity-30 backdrop-blur-sm z-[1000] px-4 py-8 ">
        <div className="modal rounded-3xl ">
          <div
            id="modal_declaration"
            className="max-w-lg p-1 md:p-6 sm:p-6 bg-opacity-60 border round-modal shadow-2xl dark:border-bg-gray-700 relative"
          >
            <button
              className="absolute top-0 right-0 m-4 bg-transparent text-blue-900 font-bold py-2 px-4 rounded focus:outline-none"
              onClick={() => onClose()}
            >
              X
            </button>
            <h5 className="mb-4 md:text-2xl sm:text-xl text-xl font-bold text-center text-blue-900 tracking-tight dark:text-blue-900 ">
              Advertencia
            </h5>
            <p className="mb-3 p-2 font-semibold text-center md:text-xl sm:text-sm text-sm font-montserrat  text-blue-900 dark:text-blue-900">
              {msj}
            </p>
            <div className="flex justify-between mx-16 md:mx-20  sm:mx-16 mt-10">
              {validate && (
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="bg-red-500 opacity-80 hover:opacity-100 text-white md:text-xl sm:text-sm text-sm font-bold py-2 px-4 rounded-3xl"
                >
                  Imprimir
                </button>
              )}
              <button
                className="bg-gray-300 md:text-xl sm:text-sm text-sm hover:bg-gray-400 dark:text-blue-900  text-blue-900  font-bold py-2 px-4 rounded-3xl mx-4"
                onClick={() => onClose()}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalPrintPatent;
