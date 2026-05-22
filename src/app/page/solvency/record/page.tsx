"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect, useContext, useCallback } from "react";
import LoadingOverlay from "@/app/components/Loader";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";
import { GlobalContext } from "@/app/context/GlobalContext";
import FooterEn from "@/app/components/Footer/FooterEn";
import Taxpayer from "@/models/Taxpayer";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import ModalPrintPatents from "@/app/components/Modal/ModalPrintPatent";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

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
    params?: { [key: string]: any };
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
interface RecordSolvency {
  id: number;
  code: string;
  state: string;
  taxpayer: string;
  rif: string;
  date_request: string;
  date_due: string;
  type: string;
  product: string;
  date_reconciled_solvency: string;
  record: string;
  date_create: string;
}

const states = {
  requesting: "En Solicitud",
  accepted: "Aceptado",
  canceled: "Cancelado",
  denied: "Negado",
};

export default function RecordSolvency() {
  useDocumentTitle("Solicitud de Solvencia");

  const { id } = useParams();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [showModalPrintPatent, setShowModalPrintPatent] = useState(false);

  const [statePic, setStatePic] = useState<string>("");

  const [record, setRecord] = useState<RecordSolvency | null>(null);
  const [showEdit, setShowEdit] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [statePV, setStatePV] = useState<string>("");
  const [showModal, setShowModal] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { state, dispatch } = useContext(GlobalContext);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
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
  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/solvency");
      return null;
    }
    return state.value.id;
  }, [state.value, router]);

  const handleDownloadPdf = () => {
    const data = {
      record_id: getFromLocalStorage(`taxpayerId`),
    };

    const token = jwt.sign(data, `${secretKey}`);

    var downloadUrl = `${url}/website/vehicle/solvency/reportpdf/${token}`;
    var link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank"; // Abre el enlace en una nueva pestaña
    document.body.appendChild(link);
    link.click();
    // Elimina el enlace del DOM después de la descarga
    document.body.removeChild(link);
  };

  // const getId = () => {
  //   if (state.value === null) {
  //     router.push("/page/solvency");
  //   } else if (!state.value) {
  //     router.push("/page/solvency");
  //   } else {
  //     return state.value.id;
  //   }
  // };

  // useEffect(() => {
  //   if (session) {
  //     if (session.user.taxpayer_id === "false") {
  //       router.push("/page/profile/create");
  //     } else {
  //       const fetchTaxpayer = async () => {
  //         const data = {
  //           id,
  //         };
  //         const token = jwt.sign(data, `${secretKey}`);
  //         const result = await fetchData(`${url}/website/record/solvency`, {
  //           token,
  //         });
  //         if (result) {
  //           setRecord(result.data);
  //         }
  //       };
  //       fetchTaxpayer();
  //     }
  //   }
  // }, [secretKey, url, session, router, id]);

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        if (!session?.user?.params?.tax_customer_2) {
          router.push("/");
          return;
        }
        const fetchSolvency = async () => {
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
              const result = await fetchData(
                `${url}/website/get/record/solvency`,
                {
                  token,
                }
              );
              if (result) {
                setRecord(result.data);
                saveToLocalStorage(`taxpayerId`, storedRecord);
              }
            } else if (storedRecord !== record_id) {
              const data = {
                id: record_id,
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/get/record/solvency`,
                {
                  token,
                }
              );
              if (result) {
                setRecord(result.data);
                saveToLocalStorage(`taxpayerId`, record_id);
              }
            } else {
              const data = {
                id: record_id,
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/get/record/solvency`,
                {
                  token,
                }
              );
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
            const result = await fetchData(
              `${url}/website/get/record/solvency`,
              {
                token,
              }
            );
            if (result) {
              setRecord(result.data);
              saveToLocalStorage(`taxpayerId`, getId());
            }
          }

          setIsLoading(false);
        };
        const fetchTaxpayer = async () => {
          const data = {
            taxpayer_id: session.user.taxpayer_id,
            taxpayer_session: session.user.taxpayer_session,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/profile`, { token });
          if (result) {
            setTaxpayerSession(result.taxpayer_session);
            // setName(result.taxpayer_session.name);
          }
        };
        fetchTaxpayer();
        fetchSolvency();
      }
    }
  }, [secretKey, url, session, router, getId]);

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

        <div className="  flex flex-col ">
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20">
                <NameTaxpayer data={taxpayerSession} />

                <div className=" bg-gray-100 container shadow-lg rounded-lg p-2 m-2 w-[21rem] sm:w-[80rem] md:w-[80rem]">
                  <div className=" flex  mt-2 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-20 md:mx-20 ">
                    <a href="/page/solvency">
                      <div className="  icono-grande">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer"
                        />
                      </div>
                    </a>
                    <div className="mx-2 flex justify-center mb-2 text-xs sm:text-2xl md:text-2xl  text-slate-500 font-montserrat">
                      <b>Solicitud de Solvencia {record.code}</b>
                    </div>
                  </div>
                  <div className="border-b-2 bg-gray-100  -mb-2 -mt-1"></div>
                  <div className="flex items-center justify-between mb-2 mt-4">
                    <div
                      className="justify-start sm:ml-16 md:ml-16 text-white text-xs py-0 px-1.5 rounded-full"
                      style={{
                        backgroundColor: `${
                          record.state === "accepted" ? "#3cb521" : "#999999"
                        }`,
                      }}
                    >
                      {record.state in states &&
                        states[record.state as keyof typeof states]}
                    </div>
                    <div className="flex-grow  sm:-ml-20  md:-ml-20 text-center text-xs  sm:text-2xl md:text-2xl text-slate-600 font-montserrat">
                      Datos Generales
                    </div>
                    <div className="col-span-12 md:col-span-4 flex justify-end space-x-2 mr-2">
                      {record.state === "accepted" && (
                        <button
                          onClick={() => setShowModalPrintPatent(true)}
                          className="justify-center py-1 mr-2 px-2 border-blue-400  border-2 hover:bg-blue-400 hover:text-white text-blue-400 font-montserrat rounded-lg  text-sm"
                          type="button"
                        >
                          <b>IMPRIMIR</b>
                        </button>
                      )}
                      {showModalPrintPatent && (
                        <ModalPrintPatents
                          routePrint={"/website/record/solvency/reportpdf"}
                          routeValidate={
                            "/website/record/solvency/validate/reportpdf"
                          }
                          userId={session.user.user_id || 1}
                          id={getFromLocalStorage(`taxpayerId`)}
                          isVisible={showModalPrintPatent}
                          onClose={() => setShowModalPrintPatent(false)}
                        />
                      )}

                      {/* {statePV !== "draft" && (
                        <>
                          <button
                            onClick={() => setShowModalPrintPatent(true)}
                            className="justify-center py-1 mr-2 px-2 border-blue-400  border-2 hover:bg-blue-400 hover:text-white text-blue-400 font-montserrat rounded-lg "
                            type="button"
                          >
                            <b>IMPRIMIR</b>
                          </button>
                        </>
                      )} */}
                    </div>
                  </div>
                  <div className="border-b-2 bg-gray-100  mb-5 mt-1"></div>
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Contribuyentes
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
                  </div>
                  <div className="border-b-2 bg-gray-100  mb-5 mt-1"></div>
                  <div className="-py-4 -mt-4 mb-2 ">
                    <div className="items-start justify-center pt-2 text-xs sm:text-2xl md:text-2xl flex text-slate-600 font-montserrat ">
                      Solicitud de solvencia
                    </div>
                  </div>
                  <div className="border-b-2 bg-gray-100  mb-5 mt-1"></div>
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Tipo de Solvencia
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
                  {record && record.record && (
                    <div className="mx-2 sm:mx-28 md:mx-28">
                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Licencia
                          </label>
                        </div>
                        <div className="w-2/3">
                          <input
                            disabled
                            className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                            value={record.record}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  {/* <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Licencia
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={record.code}
                        />
                      </div>
                    </div>
                  </div> */}
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Fecha de Creacion
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={record.date_create}
                        />
                      </div>
                    </div>
                  </div>
                  {record && record.date_reconciled_solvency && (
                    <div className="mx-2 sm:mx-28 md:mx-28">
                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Fecha de Aprobacion
                          </label>
                        </div>
                        <div className="w-2/3">
                          <input
                            disabled
                            className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                            value={record.date_reconciled_solvency}
                          />
                        </div>
                      </div>
                    </div>
                  )}{" "}
                  {record && record.date_due && (
                    <div className="mx-2 sm:mx-28 md:mx-28">
                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Fecha de Expiracion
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
                  )}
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
