import React, { ChangeEvent, useEffect, useState } from "react";
import { renderInput } from "@/app/components/RenderField";
import Carga from "../Carga";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import jwt from "jsonwebtoken";
import fetchData from "@/app/components/FetchData";

interface ModalPyPProps {
  isVisible: boolean;
  onClose: () => void;
  onAddAssoc: (assoc: Assoc) => void;
}
type Assoc = {
  id: number;
  name: string;
  rif: string;
  personal_signature: string;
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

interface ITaxpayer {
  name: string;
  taxpayer_id: string;
  user_id: number;
  rif: string;
  state: string;
  municipality: string;
  parish: string;
  sector: string;
  local_phone: string;
  cellphone: string;
  profile: boolean;
}

const ModalPyP: React.FC<ModalPyPProps> = ({
  isVisible,
  onClose,
  onAddAssoc,
}) => {
  // Mover todos los hooks al inicio, antes de cualquier condicional
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [rif, setRif] = useState("");
  const [rifError, setRifError] = useState("");
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [assocTaxpayer, setAssocTaxpayer] = useState<Assoc[]>([]);
  const [filenameError, setFilenameError] = useState("");
  const [selectedFileError, setSelectedFileError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Colocar la verificación de visibilidad después de los hooks
  if (!isVisible) return null;

  const handleRifChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value.toUpperCase();
    setRif(valor);

    if (valor.trim()) {
      setRifError("");
    }
  };

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setName(valor);

    if (valor.trim()) {
      setFilenameError("");
    }
  };

  const searchTaxpayer = async (name: string, rif: string) => {
    const data = {
      name,
      rif,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(`${url}/search/taxpayer/pyp`, { token });
    if (result) {
      setAssocTaxpayer(result.taxpayers);
    }
  };

  const handleAddAssoc = (assoc: Assoc) => {
    onAddAssoc(assoc);
    setRif("");
    setName("");
    setAssocTaxpayer([]);
    onClose();
  };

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
              onClick={() => onClose()}
            >
              X
            </button>

            <div className="container">
              <h4 className="mb-1 sm:text-2xl md:text-2xl text-xs font-bold text-center tracking-tight text-slate-500 dark:text-slate-500 ">
                Buscar asociados de contribuyentes
                <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
              </h4>
              <h6 className="mb-4 sm:text-2xl md:text-2xl text-xs font-bold text-center tracking-tight text-slate-500 dark:text-slate-500 ">
                Buscar
              </h6>
              <div className="sm:mx-28 md:mx-28 mx-2">
                {renderInput({
                  label: "Por RIF",
                  name: "rif",
                  value: rif,
                  onChange: handleRifChange,
                  readOnly: false,
                  type: "text",
                  placeholder: "V, E, J, G",
                  uppercase: false,
                  required: true,
                  max: 10,
                })}
                {rifError && (
                  <p className="text-red-600 flex justify-center ml-20 ">
                    {rifError}
                  </p>
                )}
              </div>
              <h6 className="mb-4 sm:text-2xl md:text-2xl text-xs font-bold text-center tracking-tight text-slate-500 dark:text-slate-500 "></h6>
              <div className="sm:mx-28 md:mx-28 mx-2">
                {renderInput({
                  label: "Por Nombre",
                  name: "Name",
                  value: name,
                  readOnly: false,
                  onChange: handleNameChange,
                  type: "text",
                  uppercase: false,
                  required: true,
                  placeholder: "Juan Mora",
                })}
                {filenameError && (
                  <p className="text-red-600  flex justify-center ml-20">
                    {filenameError}
                  </p>
                )}
              </div>
              <div className="border-t border-gray-300 mt-2 pt-2 mx-10"></div>
              <div>
                <div
                  style={{
                    position: "relative",
                    maxHeight: "300px",
                    overflowY: "auto",
                  }}
                >
                  <table className="w-full    text-justify text-sm  rtl:text-center overflow-x-hidden text-white-fff dark:text-white-fff">
                    <thead
                      style={{ position: "sticky", top: 0 }}
                      className="text-xs text-white-fff bg-slate-500 z-10"
                    >
                      <tr>
                        <th scope="col" className="px-2 py-3">
                          RIF
                        </th>
                        <th scope="col" className="px-0   py-3  ">
                          Nombre
                        </th>
                        <th scope="col" className="px-2 py-3 ">
                          F.P.
                        </th>
                      </tr>
                    </thead>
                    <tbody className="w-full">
                      {assocTaxpayer?.map((assoc) => (
                        <tr
                          key={assoc.id}
                          className="bg-white border-b cursor-pointer dark:bg-white hover:bg-gray-100"
                          onClick={() => handleAddAssoc(assoc)}
                        >
                          <th
                            scope="row"
                            className="px-1 py-3 font-medium text-blue-900 dark:text-blue-900"
                          >
                            {assoc.rif}
                          </th>
                          <td className="px-0 py-3  font-medium  text-blue-900 dark:text-blue-900 whitespace-nowrap  truncate max-w-[80px] ">
                            {assoc.name}
                          </td>
                          <td className="px-2 py-3 font-medium  text-blue-900 dark:text-blue-900 whitespace-normal ">
                            {assoc.personal_signature ? "Si" : "No"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* <table className="w-full    text-justify text-sm  rtl:text-center overflow-x-hidden text-white-fff dark:text-white-fff">
                <thead
                  style={{ position: "sticky", top: 0 }}
                  className="text-xs text-white-fff bg-slate-500 z-10"
                >
                  <tr>
                    <th scope="col" className="px-10 py-3">
                      RIF
                    </th>
                    <th scope="col" className="px-10   py-3  ">
                      Nombre
                    </th>
                    <th scope="col" className="px-5 py-3 ">
                      F.P.
                    </th>
                  </tr>
                </thead>
                <tbody className="w-2/3">
                  {assocTaxpayer?.map((assoc) => (
                    <tr
                      key={assoc.id}
                      className="bg-white border-b cursor-pointer dark:bg-white hover:bg-gray-100"
                      onClick={() => handleAddAssoc(assoc)}
                    >
                      <th
                        scope="row"
                        className="px-10 py-3 font-medium text-blue-900 dark:text-blue-900"
                      >
                        {assoc.rif}
                      </th>
                      <td className="px-10 py-3  font-medium  text-blue-900 dark:text-blue-900 whitespace-nowrap ">
                        {assoc.name}
                      </td>
                      <td className="px-5 py-3 font-medium  text-blue-900 dark:text-blue-900 whitespace-normal ">
                        {assoc.personal_signature ? "Si" : "No"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table> */}
              <div className="flex justify-between sm:mx-24 md:mx-24 mx-2 mt-2 sm:mt-10 md:mt-10">
                <button
                  type="button"
                  className="bg-red-500 opacity-80 hover:opacity-100 text-white sm:text-xl md:text-xl text-xs font-bold py-2 px-4 rounded-3xl"
                  onClick={() => searchTaxpayer(name, rif)}
                >
                  Buscar
                </button>
                <button
                  className="bg-gray-300 sm:text-xl md:text-xl text-xs hover:bg-gray-400 text-blue-900 dark:text-blue-900 font-bold py-2 px-4 rounded-3xl ml-0"
                  onClick={() => {
                    setRif("");
                    setName("");
                    setAssocTaxpayer([]);
                    onClose();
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

export default ModalPyP;
