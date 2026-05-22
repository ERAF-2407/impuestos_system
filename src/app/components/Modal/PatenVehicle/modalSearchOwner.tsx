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

interface ModalSearchOwner {
  isVisible: boolean;
  onClose: () => void;
  onDeclare?: () => void; // onDeclare es opcional
  onData?: () => void; // onDeclare es opcional
  onUpdateDocument: (data: any) => void;
  onAddOwner: (owner: Owner) => void;
  data: any;
  isFunction?: boolean;
}
type Owner = {
  id: number;
  name_owner: string;
  rif_owner: string;
};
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

const ModalSearchOwner: React.FC<ModalSearchOwner> = ({
  isVisible,
  onClose,
  onDeclare,
  onData,
  onUpdateDocument,
  onAddOwner,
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
  const [emptyList, setEmptyList] = useState(false);
  const [rifNumber, setRifNumber] = useState("");
  const [nameOwner, setNameOwner] = useState("");
  const [OwnerData, setOwnerData] = useState<Owner[]>([]);

  const [errorMessage, setErrorMessage] = useState("");

  const [Banks, setBank] = useState<
    string | number | readonly string[] | undefined
  >("");

  const handleNameOwner = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setNameOwner(valor);
  };
  const handleRifNumber = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setRifNumber(valor);
  };

  const searchTaxpayerOwner = async (name: string, rif: string) => {
    setErrorMessage("");
    const data = {
      name,
      rif,
    };

    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(`${url}/website/load-owner`, { token });
    if (result) {
      if (!result.data || result.data.length === 0) {
        setEmptyList(true);
      } else {
        setEmptyList(false);
        setOwnerData(result.data);
      }
    }
  };

  const pushButtonADD = async (name: string, rif: string) => {
    // Verifica si todos los campos están llenos
    if (!rif) {
      setErrorMessage("Debe cargar el RIF");
      return;
    }
    if (!name) {
      setErrorMessage("Debe cargar el Nombre.");
      return;
    }
    setErrorMessage("");

    const data = {
      checkbox_status: false,
      name,
      rif,
    };
    if (onUpdateDocument) {
      onUpdateDocument(data); // Invocar el callback con datos
    }
    onClose();
  };
  const pushButtonSend = async (dataOwner: Owner) => {
    // Verifica si todos los campos están llenos
    const data = {
      checkbox_status: false,
      id_owner: dataOwner.id,
      rif: dataOwner.rif_owner,
      name: dataOwner.name_owner,
    };
    if (onUpdateDocument) {
      onUpdateDocument(data); // Invocar el callback con datos
    }
    onClose();
  };

  const onCLoseEdit = async () => {
    const data = {
      checkbox_status: true,
    };
    if (onUpdateDocument) {
      onUpdateDocument(data); // Invocar el callback con datos
    }
    setNameOwner("");
    setRifNumber("");
    setOwnerData([]); // <- Esto limpia la tabla
    setEmptyList(false);
    setErrorMessage("");
    onClose();
  };
  if (!isVisible) return null;

  return (
    <>
      {isLoading && <Carga />}
      <div
        className="flex justify-center items-center
  h-screen fixed top-0 left-0 w-full
  bg-gray-100 bg-opacity-30 backdrop-blur-sm
  z-[1000]
  px-4 py-8   "
      >
        <div className="modal rounded-sm ">
          <div
            id="modal_documents"
            className="p-6 bg-opacity-60 modal_declaration border round-modal shadow dark:border-bg-gray-900 relative"
          >
            <button
              className="absolute top-0 right-0 m-4 bg-transparent text-blue-900 font-bold py-2 px-4 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full "
              onClick={() => {
                onCLoseEdit();
              }}
            >
              X
            </button>

            <div className="container">
              <h4 className="mb-1 md:text-2xl sm:text-xl text-base font-bold text-left tracking-tight text-slate-500 dark:text-slate-500 ">
                Buscar Propietario
                <div className="border-t border-gray-300 mt-2 pt-2 mx-1 sm:mx-10 md:mx-10"></div>
              </h4>
              <h6 className="mb-4 md:text-2xl sm:text-xl text-base font-bold text-center tracking-tight text-slate-500 dark:text-slate-500 ">
                Buscar
              </h6>
              {emptyList && (
                <div
                  className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded-xl relative mb-7 text-center"
                  role="alert"
                >
                  <span className="block sm:inline text-xs sm:text-base md:text-base">
                    No se encontraron registros. Debe registrar el propietario.
                  </span>
                </div>
              )}

              <div className="sm:mx-28 md:mx-28 mx-2">
                {renderInput({
                  label: "Por RIF",
                  name: "rif",
                  value: rifNumber,
                  onChange: handleRifNumber,
                  readOnly: false,
                  type: "text",
                  placeholder: "J000000000",
                  max: 10,
                  uppercase: true,
                  required: true,
                })}
              </div>
              <h6 className="mb-4 md:text-2xl sm:text-xl text-xs font-bold text-center tracking-tight text-slate-500 dark:text-slate-500 "></h6>
              <div className="sm:mx-28 md:mx-28 mx-2">
                {renderInput({
                  label: "Por Nombre",
                  name: "Name",
                  value: nameOwner,
                  readOnly: false,
                  onChange: handleNameOwner,
                  type: "text",
                  uppercase: true,
                  required: true,
                  placeholder: "Juan Mora",
                })}
              </div>
              <div className="border-t border-gray-300 mt-2 pt-2 mx-1 sm:mx-10 md:mx-10"></div>

              {!emptyList && (
                <div
                  style={{
                    position: "relative",
                    maxHeight: "400px",
                    overflowY: "auto",
                  }}
                >
                  <table className="w-full    text-justify text-sm  rtl:text-center overflow-x-hidden text-white-fff dark:text-white-fff">
                    <thead
                      style={{ position: "sticky", top: 0 }}
                      className="text-xs text-white-fff bg-slate-500 z-10"
                    >
                      <tr>
                        <th scope="col" className="px-1 sm:px-10 md:px-10 py-3">
                          RIF
                        </th>
                        <th
                          scope="col"
                          className="px-2 sm:px-10 md:px-10   py-3  "
                        >
                          Nombre
                        </th>
                      </tr>
                    </thead>
                    <tbody className="w-2/3">
                      {OwnerData?.map((dataOwner) => (
                        <tr
                          key={dataOwner.id}
                          className="bg-white border-b cursor-pointer dark:bg-white hover:bg-gray-100"
                          onClick={() => pushButtonSend(dataOwner)}
                        >
                          <td
                            scope="row"
                            className="sm:px-10 md:px-10 px-1 py-3 font-medium text-blue-900 dark:text-blue-900"
                          >
                            {dataOwner.rif_owner}
                          </td>
                          <td className="sm:px-10 md:px-10 px-2  py-3  font-medium  text-blue-900 dark:text-blue-900 whitespace-nowrap ">
                            {dataOwner.name_owner}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {errorMessage && (
                <div className="text-red-600 sm:text-xl md:text-xl text-xs text-center mb-4 font-montserrat">
                  {errorMessage}
                </div>
              )}
              <div className="flex justify-between mx-2 sm:mx-24 md:mx-24 mt-10">
                <button
                  type="button"
                  className="bg-red-500 opacity-90 hover:opacity-100 text-white sm:text-xl md:text-xl text-xs font-bold py-2 px-4 rounded-3xl"
                  onClick={() => searchTaxpayerOwner(nameOwner, rifNumber)}
                >
                  Buscar
                </button>
                {emptyList && (
                  <button
                    type="button"
                    className="bg-green-600 opacity-90 hover:opacity-100 text-white sm:text-xl md:text-xl text-xs font-bold py-2 px-4 rounded-3xl"
                    onClick={() => pushButtonADD(nameOwner, rifNumber)}
                  >
                    Agregar
                  </button>
                )}
                <button
                  className="bg-gray-300 sm:text-xl md:text-xl text-xs hover:bg-gray-400 text-blue-900 dark:text-blue-900 font-bold py-2 px-4 rounded-3xl ml-0"
                  onClick={() => {
                    onCLoseEdit();
                  }}
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalSearchOwner;
