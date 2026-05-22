"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect, useContext, useCallback } from "react";
import FooterEn from "@/app/components/Footer/FooterEn";
import LoadingOverlay from "@/app/components/Loader";
import Link from "next/link";
import { faArrowLeftLong, faCloudDownload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Modal from "@/app/components/Modal/Modal";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";
import { GlobalContext } from "@/app/context/GlobalContext";
import TableComponent from "@/app/components/Table/Table";
import SimpleTable from "@/app/components/Table/SimpleTable";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import ValidateDeclaration from "@/app/components/ValidateDeclaration";
import RequisitoItemRead from "@/app/components/RequisitoItemRead";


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
    profile?: string;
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
interface DeclarationsLine {
  line_id: string;
  line_ea_code: string;
  line_ea_name: string;
  line_declared_amount: string;
  line_pre_declared: string;
  line_discount: string;
  line_amount: Number;
  line_minimun_amount: Number;
  line_bs_amount: Number;
  line_ptr_amount: Number;
}

interface InvoiceLine {
  id: number;
  invoice_number: string;
  date_invoice: string;
  date_due_invoice: string;
  invoice_amount_total: Number;
  state_invoice: string;
}

interface RecordDeclared {
  id: number;
  code: string;
  state: string;
  time_declaration: string;
  taxpayer_name: string;
  rif: string;
  patent_code: string;
  total_amount: number;
  bs_amount: number;
  ptr_amount: number;
  declaration_date: string;
  retention_checker?: boolean;
  retention_amount?: number | undefined;
  attachment_id?: string;
  attachment_filename?: string;

  declarations_lines: DeclarationsLine[];
  invoice_data: InvoiceLine[];
}

interface Requirements {
  requirement_id: number;
  record: {
    id: number;
  }
}
const columns_declarations = [
  // {label: "ID", key: "id",},
  { label: "Código", key: "line_ea_code" },
  { label: "Actividad Económica", key: "line_ea_name" },
  // {label: "Monto declarado", key: "line_declared_amount",},
  // {label: "Alícuota", key: "line_amount"},
  // {label: "Mínimo tributario", key: "line_minimun_amount"},
  // {label: "Tributo devengado", key: "line_bs_amount"},
  // {label: "Cantidad en UCD", key: "line_ptr_amount"}
];

const columns_invoice = [
  // {label: "ID", key: "id",},
  { label: "Número", key: "invoice_number" },
  { label: "Fecha del recibo", key: "date_invoice" },
  { label: "Fecha de Vecimiento", key: "date_due_invoice" },
  { label: "Total", key: "invoice_amount_total" },
  { label: "Estatus", key: "state_invoice" },
];

function formatNumber(num: number): string {
  // Convertir a string con dos decimales fijos, sin redondeo
  let [integerPart, decimalPart] = num.toFixed(2).split(".");

  // Formatear la parte entera (separar cada 3 dígitos con un punto)
  integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  // Unir parte entera y decimal, reemplazando el punto decimal por coma
  return `${integerPart},${decimalPart}`;
}

function formatNumberUCD(num: number): string {
  // Convertir a string con dos decimales fijos, sin redondeo
  let [integerPart, decimalPart] = num.toFixed(8).split(".");

  // Formatear la parte entera (separar cada 3 dígitos con un punto)
  integerPart = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  // Unir parte entera y decimal, reemplazando el punto decimal por coma
  return `${integerPart},${decimalPart}`;
}

export default function RecordDeclarationsDeclared() {
  useDocumentTitle("Declaraciones");

  const [record, setRecord] = useState<RecordDeclared | null>(null);

  // const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(null);

  // Lista de requisitos para la actualizacion
  const [requirementsData, setRequirementsData] = useState<Requirements[] | null>([])
  const [requirements, setRequirements] = useState<any>([])

  // const { id } = useParams();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const { state, dispatch }  = useContext(GlobalContext);

  // const getId = () => {
  //   if (state.value === null) {
  //     router.push("/page/declarations/declared");
  //   } else if (!state.value) {
  //     router.push("/page/declarations/declared");
  //   } else {
  //     return state.value.id;
  //   }
  // };
  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/declarations/declared");
    } else {
      return state.value.id;
    }
  }, [state.value, router]);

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
  /**
   * Funcion que maneja la descarga de la imagen/archivo adjunto a un requisito en una delcaracion
   * @param id -> Identificador del recurso a descargar de base de datos
   */
  async function funtionDownloadImagen( id : string | number) {
    // Se obtiene el base 64
    const data = {
      attachment_id: id,
    };

    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(`${url}/website/content/docs`, { token });
    
    if (result) {
      // Se intenta decodificar el contenido enviado
      try {
            const { filename, mimetype, data } = result
            // Primera decodificación
            const firstDecode  = atob(data);
            // Primera decodificación
            const secondDecode = atob(firstDecode);
            const bytesChars = secondDecode.split('').map(c => c.charCodeAt(0));
            const blob = new Blob([new Uint8Array(bytesChars)], { type: mimetype });

            // Creacion del objeto descargable
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.target = "_blank";
            a.download = filename;
            // Operación de descarga al usuario
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
      } catch (error) {
        console.log(error)        
      }

    }
  }

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        if (!record) {
          const fetchTaxpayer = async () => {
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

          fetchTaxpayer();
          columns_declarations.splice(2, columns_declarations.length);

          const fetchDeclared = async () => {
            const storedRecord = getFromLocalStorage(`declarationRecord`);

            if (storedRecord) {
              let record_id = null;
              if (state.value === null) {
                record_id = null;
              } else if (!state.value) {
                record_id = null;
              } else {
                record_id = state.value.id;
              }
              if (record_id === null) {
                const data = {
                  declaration_id: storedRecord,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/record/declaration/declared`,
                  { token }
                );
                if (result) {
                  if (
                    result.declaration.IrConfigParaValuesBoolean == "True" &&
                    result.declaration.type_patent == "Industrial"
                  ) {
                    columns_declarations.push({
                      label: "Monto a Declarar",
                      key: "line_pre_declared",
                    });
                    columns_declarations.push({
                      label: "Monto Deducible",
                      key: "line_discount",
                    });
                  }
                  columns_declarations.push({
                    label: "Monto Declarado",
                    key: "line_declared_amount",
                  });
                  columns_declarations.push({
                    label: "Alícuota",
                    key: "line_amount",
                  });
                  columns_declarations.push({
                    label: "Mínimo tributario",
                    key: "line_minimun_amount",
                  });
                  columns_declarations.push({
                    label: "Tributo devengado",
                    key: "line_bs_amount",
                  });
                  columns_declarations.push({
                    label: "Cantidad en UCD",
                    key: "line_ptr_amount",
                  });

                  setRecord(result.declaration);
                }
              } else if (storedRecord !== record_id) {
                const data = {
                  declaration_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/record/declaration/declared`,
                  { token }
                );
                if (result) {
                  if (
                    result.declaration.IrConfigParaValuesBoolean == "True" &&
                    result.declaration.type_patent == "Industrial"
                  ) {
                    columns_declarations.push({
                      label: "Monto a Declarar",
                      key: "line_pre_declared",
                    });
                    columns_declarations.push({
                      label: "Monto Deducible",
                      key: "line_discount",
                    });
                  }
                  columns_declarations.push({
                    label: "Monto Declarado",
                    key: "line_declared_amount",
                  });
                  columns_declarations.push({
                    label: "Alícuota",
                    key: "line_amount",
                  });
                  columns_declarations.push({
                    label: "Mínimo tributario",
                    key: "line_minimun_amount",
                  });
                  columns_declarations.push({
                    label: "Tributo devengado",
                    key: "line_bs_amount",
                  });
                  columns_declarations.push({
                    label: "Cantidad en UCD",
                    key: "line_ptr_amount",
                  });
                  setRecord(result.declaration);
                  saveToLocalStorage(`declarationRecord`, record_id);
                }
              } else {
                const data = {
                  declaration_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/record/declaration/declared`,
                  { token }
                );
                if (result) {
                  if (
                    result.declaration.IrConfigParaValuesBoolean == "True" &&
                    result.declaration.type_patent == "Industrial"
                  ) {
                    columns_declarations.push({
                      label: "Monto a Declarar",
                      key: "line_pre_declared",
                    });
                    columns_declarations.push({
                      label: "Monto Deducible",
                      key: "line_discount",
                    });
                  }
                  columns_declarations.push({
                    label: "Monto Declarado",
                    key: "line_declared_amount",
                  });
                  columns_declarations.push({
                    label: "Alícuota",
                    key: "line_amount",
                  });
                  columns_declarations.push({
                    label: "Mínimo tributario",
                    key: "line_minimun_amount",
                  });
                  columns_declarations.push({
                    label: "Tributo devengado",
                    key: "line_bs_amount",
                  });
                  columns_declarations.push({
                    label: "Cantidad en UCD",
                    key: "line_ptr_amount",
                  });
                  setRecord(result.declaration);
                  saveToLocalStorage(`declarationRecord`, record_id);
                }
              }
            } else {
              const data = {
                declaration_id: getId(),
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/record/declaration/declared`,
                { token }
              );
              if (result) {
                if (
                  result.declaration.IrConfigParaValuesBoolean == "True" &&
                  result.declaration.type_patent == "Industrial"
                ) {
                  columns_declarations.push({
                    label: "Monto a Declarar",
                    key: "line_pre_declared",
                  });
                  columns_declarations.push({
                    label: "Monto Deducible",
                    key: "line_discount",
                  });
                }
                columns_declarations.push({
                  label: "Monto Declarado",
                  key: "line_declared_amount",
                });
                columns_declarations.push({
                  label: "Alícuota",
                  key: "line_amount",
                });
                columns_declarations.push({
                  label: "Mínimo tributario",
                  key: "line_minimun_amount",
                });
                columns_declarations.push({
                  label: "Tributo devengado",
                  key: "line_bs_amount",
                });
                columns_declarations.push({
                  label: "Cantidad en UCD",
                  key: "line_ptr_amount",
                });
                setRecord(result.declaration);
                saveToLocalStorage(`declarationRecord`, getId());
              }
            }
          };
          fetchDeclared();
        }
      }
    }
  }, [session, router, record, secretKey, url, getId, state.value]);

  useEffect(() => {
    // Limpia los requisitos
    setRequirements([])
    setRequirementsData([]);
    // AbortController para abortar las peticiones que lleguen e intenten montar otra vez los requisitos
    const controller = new AbortController();

    const fetchRequirements = async () => {
      try {
        // Se obtiene el ID de la delcaracion desde el localStorage
        const declaration_id = getFromLocalStorage(`declarationRecord`);
        const reqData = {
          declaration_id: declaration_id,
        };
        // Se firma la informacion y se envia
        const reqToken = jwt.sign(reqData, `${secretKey}`);
        const reqRes = await fetchData(`${url}/website/declaration/consult/requierement`, { token: reqToken });

        if (reqRes.status) {
          // Se setean en el state de requirements
          setRequirements(reqRes.requirements)
        } else {
          setRequirements([]);
        }
      } catch (e: any) {
        if (e.name !== "AbortError") throw e;
      }
    };

    fetchRequirements();

    // Impide de que queden peticiones sueltas esperando setear y renderizarse
    return () => controller.abort();
    
  }, [record])

  useEffect(() => {
    
    if (requirements.length > 0) {
      setRequirementsData(requirements);
    } 
    // Limpieza al desmontar
    return () => setRequirementsData([]);
  }, [requirements]);

  if (session && session.user.profile === "true") {
    return <ValidateDeclaration />;
  }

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
        <NameTaxpayer data={taxpayerSession} />
        <div className=" flex flex-col items-center justify-center">
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto mt-4 sm:mt-10 md:mt-10 mb-20 ">
                <div className="bg-gray-100 container shadow-lg rounded-lg p-2 m-2 w-[21rem] sm:w-[80rem] md:w-[80rem]">
                  <div className="  flex  border-b-2 mt-1 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-2 md:mx-20">
                    <a href="/page/declarations/declared">
                      <div className="  icono-grande">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer"
                        />
                      </div>
                    </a>
                    <div className="mx-2 flex justify-center  sm:text-2xl md:text-2xl text-xl text-slate-500 font-montserrat">
                      <b>Declaradas</b>
                    </div>
                  </div>

                  <div className="  flex">
                    <div className=" justify-start sm:mx-28 md:mx-28 mx-2  text-xs   bg-lime-600 mt-4 mb-14 -pb-2 hover:bg-lime-600  text-white py-0 px-0.5 rounded-full shadow-lg transform hover:scale-105 transition duration-300 ease-in-out ">
                      {record?.state}
                    </div>

                    <div className="items-center flex sm:mx-2 md:mx-20 mx-2 justify-center  mb-10  mt-2  sm:text-2xl md:text-2xl text-lg text-slate-600 font-montserrat ">
                      Datos Generales
                    </div>
                  </div>
                  <div className="border-b-2 bg-gray-100 mx-2 sm:mx-2 md:mx-20 -mt-9 mb-4"></div>
                  <div className="sm:mx-2 md:mx-28 mx-0">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Código Declaración
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.code}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Contribuyente
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.taxpayer_name}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          RIF
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.rif}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Código de Licencia
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.patent_code}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Fecha de Declaración
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.declaration_date}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Período
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.time_declaration}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Monto ingreso bruto declarado
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>
                          {record?.total_amount
                            ? formatNumber(record.total_amount)
                            : ""}
                        </b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Monto tributo devengado
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>
                          {record?.bs_amount
                            ? formatNumber(record.bs_amount)
                            : ""}
                        </b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Monto en UCD
                        </label>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>
                          {record?.ptr_amount
                            ? formatNumberUCD(record.ptr_amount)
                            : ""}
                        </b>
                      </div>
                    </div>

                    { record?.retention_checker && (
                      <div>

                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 text-sm font-montserrat">
                              Monto de la retención
                            </label>
                          </div>
                          <div className="w-2/3 text-sm">
                            <b>
                              {formatNumber(record.retention_amount ? record.retention_amount : 0.0)}
                            </b>
                          </div>
                        </div>

                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 text-sm font-montserrat">
                              Comprobante de retención
                            </label>
                          </div>
                          <div className="w-2/3 text-sm">
                            <button
                              className="transition-all underline text-blue-900 hover:text-blue-500 flex gap-2 justify-center items-center"
                              onClick={ async (e) => {
                                e.preventDefault()
                                await funtionDownloadImagen(record.attachment_id!!)}}
                            >
                              <FontAwesomeIcon
                                icon={faCloudDownload}
                                fontSize={16}
                                className="text-blue-900 cursor-pointer"
                               />
                              { record?.attachment_filename!! }
                            </button>
                          </div>
                        </div>

                      </div>
                      )}

                    <div>
                      {
                        requirementsData && requirementsData.length > 0 && (
                        <>
                          <div className="border-y-2 mb-2">
                            <p className="text-center text-2xl-lg mt-4 font-bold mb-2">Requisitos</p>  
                          </div>
                          {
                            requirementsData.map((req, index) => (
                              <RequisitoItemRead
                                key={req.record.id}
                                requisito={req}
                                funtionDownloadImagen={funtionDownloadImagen}
                              />
                            ))
                          }
                        </>
                        )
                      }
                    </div>
                    <div className="overflow-x-auto">
                      <SimpleTable
                        columns={columns_declarations}
                        data={record?.declarations_lines || []}
                      />
                    </div>
                    <div className="mt-5 mb-3 flex justify-left text-base text-blue-900 font-montserrat">
                      <b>Recibos de Pago</b>
                    </div>

                    <div className="overflow-x-auto">
                      <SimpleTable
                        route={
                          record?.invoice_data.some(
                            (invoice) => invoice.state_invoice !== "Abierto"
                          )
                            ? "/page/payment/paymentReceipts/record/"
                            : "/page/payment/pendingPayment/record/"
                        }
                        columns={columns_invoice}
                        data={record?.invoice_data || []}
                      />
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
