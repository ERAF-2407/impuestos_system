"use client";

import axios from "axios";
import React, { useState } from "react";
import jwt from "jsonwebtoken";

interface ModalRequestProps {
  isVisible: boolean;
  onClose: () => void;
  id: number;
  route: string;
  msj: string;
  strButton: string;
}

const ModalRequest: React.FC<ModalRequestProps> = ({
  isVisible,
  onClose,
  id,
  route,
  msj,
  strButton,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [AceptarError, setAceptarError] = useState("");

  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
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

  const handleDeclare = async () => {
    setIsLoading(true);

    const data = {
      patent_id: id,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(`${url}${route}`, { token });
    if (result.status) {
      setAceptarError("");
      onClose(); // Cierra el modal después de intentar agregar
      window.location.reload();
    } else {
      setAceptarError(result.error);
    }
  };
  return (
    <>
      <div
        className="flex justify-center items-center h-screen fixed top-0 left-0 w-full bg-gray-100 bg-opacity-30 backdrop-blur-sm z-[1000] px-8 py-8 
"
      >
        <div className="modal  ">
          <div
            id="modal_declaration"
            className="max-w-lg p-6 bg-opacity-60  border round-modal shadow-2xl dark:border-bg-gray-700 relative"
          >
            <button
              className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => onClose()}
            >
              X
            </button>
            <h5 className="mb-4 text-xs sm:text-2xl md:text-2xl font-bold text-center text-blue-900 tracking-tight dark:text-blue-900 ">
              Advertencia
            </h5>
            <p className="mb-3 p-2 font-semibold font-montserrat text-justify text-blue-900 dark:text-blue-900 text-xs sm:text-xl md:text-xl">
              {msj}
            </p>
            <div className="flex justify-between mx-2 sm:mx-24 md:mx-24 mt-10">
              <button
                type="button"
                onClick={handleDeclare}
                className="bg-red-500 opacity-80 hover:opacity-100 text-white text-xs sm:text-xl md:text-xl font-bold py-2 px-4 rounded-3xl"
              >
                {strButton}
              </button>
              <button
                className="bg-gray-300 text-xs sm:text-xl md:text-xl hover:bg-gray-400 dark:text-blue-900  text-blue-900  font-bold py-2 px-4 rounded-3xl ml-0"
                onClick={() => onClose()}
              >
                Cerrar
              </button>
            </div>
            {AceptarError && (
              <p className="text-red-600 flex justify-center text-justify -my-8 p-10 text-xs sm:text-xl md:text-xl">
                {AceptarError}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalRequest;
