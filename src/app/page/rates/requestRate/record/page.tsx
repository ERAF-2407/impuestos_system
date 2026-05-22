"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect, useContext } from "react";
import LoadingOverlay from "@/app/components/Loader";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";
import { GlobalContext } from "@/app/context/GlobalContext";
import FooterEn from "@/app/components/Footer/FooterEn";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import ModalPrintPatents from "@/app/components/Modal/ModalPrintPatent";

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

interface RecordRate {
  id: number;
  code: string;
  state: string;
  taxpayer: string;
  rif: string;
  date_request: string;
  date_due: string;
  type: string;
  product: string;
  name: string;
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
const states = {
  requested: "En Solicitud",
  approved: "Aprobado",
  canceled: "Cancelado",
  finished: "Finalizado",
};
export default function RecordRates() {
  useDocumentTitle("Solicitud de Tasa");

  const { id } = useParams();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  const [record, setRecord] = useState<RecordRate | null>(null);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [showModalPrintPatent, setShowModalPrintPatent] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { state, dispatch } = useContext(GlobalContext);

  function saveToLocalStorage(key: any, value: any) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }

  function getFromLocalStorage(key: any) {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : null;
    } catch (error) {
      console.error("Error getting from localStorage:", error);
      return null;
    }
  }

  const getId = () => {
    if (state.value === null) {
      router.push("/page/rates/requestRate");
    } else if (!state.value) {
      router.push("/page/rates/requestRate");
    } else {
      return state.value.id;
    }
  };
  const handleDownloadPdf = () => {
    const data = {
      record_id: getFromLocalStorage(`taxpayerId`),
    };

    const token = jwt.sign(data, `${secretKey}`);

    var downloadUrl = `${url}/website/rate/request/reportpdf/${token}`;
    var link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank"; // Abre el enlace en una nueva pestaña
    document.body.appendChild(link);
    link.click();
    // Elimina el enlace del DOM después de la descarga
    document.body.removeChild(link);
  };
  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        const fetchTaxpayer = async () => {
          const data = {
            id,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/record/rate/request`, {
            token,
          });
          if (result) {
            setRecord(result.data);
          }
        };
        const fetchTaxpayerSession = async () => {
          const data = {
            taxpayer_id: session.user.taxpayer_id,
            taxpayer_session: session.user.taxpayer_session,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/profile`, { token });
          if (result) {
            setTaxpayerSession(result.taxpayer_session);
          }
        };
        fetchTaxpayerSession();
        fetchTaxpayer();
      }
    }
  }, [secretKey, url, session, router, id]);

  const fetchTaxpayer = async () => {
    setIsLoading(true);

    const storedRecord = getFromLocalStorage(`taxpayerId`);

    if (storedRecord) {
      let record_id = null;
      if (!state.value) {
        record_id = null;
      } else {
        record_id = state.value.id;
      }

      if (record_id === null) {
        console.log(storedRecord);
        const data = {
          id: storedRecord,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/record/rate/request`, {
          token,
        });
        if (result) {
          setRecord(result.data);
          saveToLocalStorage(`taxpayerId`, storedRecord);
        }
      } else if (storedRecord !== record_id) {
        const data = {
          id: record_id,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/record/rate/request`, {
          token,
        });
        if (result) {
          setRecord(result.data);
          saveToLocalStorage(`taxpayerId`, record_id);
        }
      } else {
        const data = {
          id: record_id,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/record/rate/request`, {
          token,
        });
        if (result) {
          setRecord(result.data);
          saveToLocalStorage(`taxpayerId`, record_id);
        }
      }
    } else {
      const data = {
        id: getId(),
      };
      const token = jwt.sign(data, `${secretKey}`);
      const result = await fetchData(`${url}/website/record/rate/request`, {
        token,
      });
      if (result) {
        setRecord(result.data);
        saveToLocalStorage(`taxpayerId`, getId());
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchTaxpayer();
  }, []);

  if (!record) {
    return <LoadingOverlay />;
  }
  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <form>
        {isLoading && <Carga />}

        <div className=" flex flex-col   items-center justify-center">
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20 ">
                <NameTaxpayer data={taxpayerSession} />

                <div className="bg-gray-100 container shadow-lg rounded-lg p-2 m-2 w-[21rem] sm:w-[80rem] md:w-[80rem]">
                  <div className="  flex   mt-2 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-20 md:mx-20">
                    <a href="/page/rates/requestRate">
                      <div className="  icono-grande">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer"
                        />
                      </div>
                    </a>
                    <div className="mx-2 flex justify-center  text-sm  sm:text-2xl md:text-2xl text-slate-500 font-montserrat">
                      <b>Solicitud de Tasa {record.code}</b>
                    </div>
                  </div>
                  <div className="border-b-2 bg-gray-100  -mb-2 -mt-1"></div>

                  <div className="flex items-center justify-between mb-2 mt-4">
                    <div
                      className="justify-start sm:ml-16 md:ml-16 text-white text-xs py-0 px-1.5 rounded-full"
                      style={{
                        backgroundColor: `${
                          record.state === "approved" ? "#3cb521" : "#999999"
                        }`,
                      }}
                    >
                      {record.state in states &&
                        states[record.state as keyof typeof states]}
                    </div>
                    <div className="flex-grow  sm:-ml-20  md:-ml-20 text-center text-xs   sm:text-2xl md:text-2xl text-slate-600 font-montserrat">
                      Datos Generales
                    </div>
                    <div className="col-span-12 md:col-span-4 flex justify-end space-x-2 mr-2">
                      {record.state === "approved" && (
                        <button
                          onClick={() => handleDownloadPdf()}
                          className="justify-center py-1 mr-2 px-2 border-blue-400  border-2 hover:bg-blue-400 hover:text-white text-xs text-blue-400 font-montserrat rounded-lg "
                          type="button"
                        >
                          <b>IMPRIMIR</b>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="border-b-2 bg-gray-100  mb-5 mt-1"></div>

                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Contribuyente
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={record.taxpayer}
                        />
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Rif
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={record.rif}
                        />
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Fecha de Solicitud
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={record.date_request}
                        />
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Fecha Vencimiento
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={record.date_due}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="py-4 ">
                    <div className="border-b-2 bg-gray-100  -mb-1 mt-1"></div>

                    <div className="items-start justify-center pt-2 text-xs sm:text-2xl md:text-2xl flex text-slate-600 font-montserrat ">
                      Registro de Tasa
                    </div>
                    <div className="border-b-2 bg-gray-100  mb-5 mt-1"></div>
                  </div>
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Tipo de Tasa
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={record.type}
                        />
                      </div>
                    </div>
                  </div>
                  {record && record.name && (
                    <div className="mx-2 sm:mx-28 md:mx-28">
                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Código
                          </label>
                        </div>
                        <div className="w-2/3">
                          <input
                            disabled
                            className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                            value={record.name}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Producto
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={record.product}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
      <FooterEn />
    </>
  );
}
