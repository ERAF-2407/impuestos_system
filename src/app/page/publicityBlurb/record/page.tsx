"use client";
import React, {
  useState,
  useEffect,
  ChangeEvent,
  FormEvent,
  useRef,
  useCallback,
  useContext,
} from "react";
import { useSession } from "next-auth/react";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import { useRouter } from "next/navigation";
import { CircularProgressbar } from "react-circular-progressbar";
import FooterEn from "@/app/components/Footer/FooterEn";
import Modal from "@/app/components/Modal/Modal";
import axios from "axios";
import jwt from "jsonwebtoken";
import LoadingOverlay from "@/app/components/Loader";
import "react-circular-progressbar/dist/styles.css";
import "flowbite";
import Carga from "@/app/components/Carga";
import MyMap from "@/app/components/Maps/Maps";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import ModalPyP from "@/app/components/Modal/ModalPyP";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import { GlobalContext } from "@/app/context/GlobalContext";
import ResUser from "@/models/ResUser";
import ModalRequestReverse from "@/app/components/Modal/ModalRequestReverse";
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
    profile?: string;
    check?: string;
    taxpayer_session?: string;
    params?: { [key: string]: any };
  };
}
type TodayErrorType = {
  [key: string]: string; // O [key: number]: string; si requirement.id es un número
};
type Assoc = {
  id: number;
  name: string;
  rif: string;
};

type Data = {
  code: string;
  id: number;
};
type Product = {
  id: number;
  name: string;
  check: boolean;
};
interface ITaxpayer {
  id: number;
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
  municipality_id: number;
}

interface Document {
  name_mercantile: string;
  filename: string;
  attachment: number;
}

type Modality = {
  id: number;
  name: string;
};

type Conf = {
  id: number;
  modality_id: number;
  new: boolean;
  register_type_pyp_id: number;
  name: string;
  conf: string;
  number_units: number | string;
  heigth: number | string;
  width: number | string;
  tmp: number | string;
  photo: string;
  file: string;
  fileValid?: File | null;
  have_it: boolean;
};

type Requirement = {
  id: number;
  name: string;
  type_pyp_id: number;
  p_env_q: string;
  date_request: string;
  date_due: string;
  tmp: number | string;
  photo: string;
  file_name: string;
  file?: File | null;
  fileValid?: File | null;

  have_it: number;
  check: boolean;
  have: boolean;
  state: string;
  // Booleano para indicar si tiene el requisito
};

type Parish = {
  id: number;
  name: string;
};

type Sector = {
  id: number;
  name: string;
};

interface FileWithBinary {
  name: string;
  binary: Uint8Array;
  type: string;
}
interface ErrorMessages {
  [key: string]: string | undefined; // Permite cualquier clave de tipo string con un valor de string o undefined
}
interface FilesByRequirement {
  [key: string]: (File | FileWithBinary)[];
}
const fetchData = async (url: any, data: any) => {
  try {
    const response = await axios.post(url, data, {
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (response.data.result) {
      return JSON.parse(response.data.result);
    }
  } catch (error) {
    // console.error("Error fetching data:", error);
    return null;
  }
};
const states = {
  draft: "Borrador",
  request: "Solicitado",
  in_evaluation: "En Evaluación",
  approved: "Aprobado",
  in_arrears: "En Mora",
  suspended_mayor: "Suspendido por el Alcalde",
  suspended_taxpayer: "Suspendido por el Contribuyente",
  canceled: "Cancelado",
  final_closure: "Cierre Final",
  denied: "Denegado",
  exonerated: "Exonerado",
  disabled: "Deshabilitado",
  aproved_in_grace: "Aprobado en Período de Gracia",
  pre_approved: "Pre Aprobado",
  finalized: "Finalizado",
};
export default function RecordPublicityBlurb() {
  useDocumentTitle("Solicitud de Publicidad y Propaganda");

  const [isLoading, setIsLoading] = useState(false);
  useState<FilesByRequirement>({});
  const [have, setHave] = useState(false);
  const [errorExpedients, setErrorExpedients] = useState("");
  const [addedRecords, setAddedRecords] = useState<number[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [code, setCode] = useState<string>("");
  const [showModalRequest, setShowModalRequest] = useState(false);
  const [showModalReverse, setShowModalReverse] = useState(false);
  const [showModalPrintPatent, setShowModalPrintPatent] = useState(false);

  const [showModalPyP, setShowModalPyP] = useState(false);
  const [showModalAlert, setShowModalAlert] = useState(false);
  const [assocTaxpayer, setAssocTaxpayer] = useState<Assoc>();
  const [error, setError] = useState("");
  const [butn, setButn] = useState("");
  const [butnError, setButnError] = useState("");
  const [checkData, setCheckData] = useState(false);
  const [parishError, setParishError] = useState("");
  const [sectorError, setSectorError] = useState("");
  const [streetError, setStreetError] = useState("");
  const [buildingError, setBuildingError] = useState("");
  const [homeNumberError, setHomeNumberError] = useState("");
  const [licencia, setLicencia] = useState("");
  const [modality, setModality] = useState("");
  const [modalitys, setModalitys] = useState<Modality[]>([]);
  const [typePyp, setTypePyp] = useState("");
  const [typePyps, setTypePyps] = useState<Modality[]>([]);
  const [typePypError, setTypePypError] = useState("");
  const [todayError, setTodayError] = useState<TodayErrorType>({});
  const [modalityError, setModalityError] = useState("");
  const [typeTaxpayer, setTypeTaxpayer] = useState("");
  const [typeTaxpayerError, setTypeTaxpayerError] = useState("");
  const [licenciaError, setLicenciaError] = useState("");
  const [byProperty, setByProperty] = useState<Data[]>([]);
  const [byLae, setByLae] = useState<Data[]>([]);
  const [byVehicle, setByVehivle] = useState<Data[]>([]);
  const [records, setRecords] = useState<Data[]>([]);
  const [townhallData, setTownhall] = useState<ITaxpayer | null>(null);
  const [confPyp, setConfPyp] = useState<Conf[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [errorMessages, setErrorMessages] = useState<ErrorMessages>({});
  const steps: any = 5;
  const totalSteps = 5;
  const router = useRouter();
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const [currentStep, setCurrentStep] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [textoLabel, setTextoLabel] = useState("Tipo de Tasa");
  // const [fileName, setFileName] = useState("Click para subir archivo.");
  const [fileName, setFileName] = useState("");
  const [fileNames, setFileNames] = useState("");
  const [imageError, setImageError] = useState("");
  const [generalError, setGeneralError] = useState("");
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [municipality, setMunicipality] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [parish, setParish] = useState<
    string | number | readonly string[] | undefined
  >("");
  // const [sectors, setSectors] = useState<Sector[]>([]);
  const [sector, setSector] = useState("");

  const [street, setStreet] = useState("");
  const [homeNumber, setHomeNumber] = useState("");

  const selectRef = useRef(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [building, setBuilding] = useState("");
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [showEdit, setShowEdit] = useState(false);
  const [statePic, setStatePic] = useState<string>("");
  const [subStateDict, setSubStateDict] = useState<string>("");
  const [conditionDict, setConditionDict] = useState<string>("");
  const [requerimentDict, setRequerimentDict] = useState<string>("");

  const [loadingError, setLoadingError] = useState("");
  const [quantityError, setQuantityError] = useState("");
  const [areaError, setAreaError] = useState("");
  const [areaQuantityError, setAreaQuantityError] = useState("");
  const { state, dispatch } = useContext(GlobalContext);
  const [activityIds, setActivityIds] = useState<any[]>([]);
  const [lat, setLat] = useState(0);
  const [lon, setLon] = useState(0);

  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/publicityBlurb");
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

  const handleNext = async () => {
    const FormOne = document.getElementById("current1");
    const FormTwo = document.getElementById("current2");
    const FormThree = document.getElementById("current3");
    const FormFour = document.getElementById("current4");
    const FormFive = document.getElementById("current5");

    // Verifica si currentStep es 1, muestra current1 y oculta current2
    if (currentStep === 1) {
      if (FormOne) {
        FormOne.style.display = "none"; // Asegúrate de que current1 esté visible
      }
      if (FormTwo) {
        FormTwo.style.display = "block";
      }
      if (FormThree) {
        FormThree.style.display = "none";
      }
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 2) {
      if (FormOne) {
        FormOne.style.display = "none"; // Asegúrate de que current1 esté visible
      }
      if (FormTwo) {
        FormTwo.style.display = "none";
      }
      if (FormThree) {
        FormThree.style.display = "block";
      }
      if (FormFour) {
        FormFour.style.display = "none";
      }
      if (FormFive) {
        FormFive.style.display = "none";
      }

      setCurrentStep(currentStep + 1);
    } else if (currentStep === 3) {
      if (FormOne) {
        FormOne.style.display = "none"; // Asegúrate de que current1 esté visible
      }
      if (FormTwo) {
        FormTwo.style.display = "none";
      }
      if (FormThree) {
        FormThree.style.display = "none";
      }
      if (FormFour) {
        FormFour.style.display = "block";
      }
      if (FormFive) {
        FormFive.style.display = "none";
      }
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 4) {
      if (FormOne) {
        FormOne.style.display = "none"; // Asegúrate de que current1 esté visible
      }
      if (FormTwo) {
        FormTwo.style.display = "none";
      }
      if (FormThree) {
        FormThree.style.display = "none";
      }
      if (FormFour) {
        FormFour.style.display = "none";
      }
      if (FormFive) {
        setIsLoading(true);
        FormFive.style.display = "block";
        // const listaIds: number[] = confPyp.map((objeto) => objeto.id);
        // const data = {
        //   conf_ids: listaIds,
        // };
        // const token = jwt.sign(data, `${secretKey}`);
        // const result = await fetchData(`${url}/search/requirements/pyp`, {
        //   token,
        // });
        // if (result) {
        //   console.log("Requisitos: ", result.requirements);
        //   setRequirements(result.requirements);
        // }
        setIsLoading(false);
      }

      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    const FormOne = document.getElementById("current1");
    const FormTwo = document.getElementById("current2");
    const FormThree = document.getElementById("current3");
    const FormFour = document.getElementById("current4");
    const FormFive = document.getElementById("current5");

    // Verifica si currentStep es mayor que 1 para asegurar que haya avanzado al menos un paso
    if (currentStep > 1 && currentStep <= 5) {
      // Asegúrate de que currentStep esté dentro del rango deseado
      // Oculta el formulario anterior y muestra el actual
      switch (currentStep) {
        case 2:
          if (FormOne) {
            FormOne.style.display = "block";
          }
          if (FormTwo) {
            FormTwo.style.display = "none";
          }
          break;
        case 3:
          if (FormOne) {
            FormOne.style.display = "none";
          }
          if (FormTwo) {
            FormTwo.style.display = "block";
          }
          if (FormThree) {
            FormThree.style.display = "none";
          }
          break;
        case 4:
          if (FormTwo) {
            FormTwo.style.display = "none";
          }
          if (FormThree) {
            FormThree.style.display = "block";
          }
          if (FormFour) {
            FormFour.style.display = "none";
          }
          break;
        case 5:
          if (FormThree) {
            FormThree.style.display = "none";
          }
          if (FormFour) {
            FormFour.style.display = "block";
          }
          if (FormFive) {
            FormFive.style.display = "none";
          }
          break;
        // Eliminado el caso para el paso 6 como solicitaste
        default:
          console.log("Paso inválido");
      }
      setCurrentStep(currentStep - 1); // Retrocede al paso anterior
    }
  };

  const handleValidation = () => {
    let valid = true;
    const validFileTypes = ["image/jpeg", "image/png", "application/pdf"];
    const newErrorMessages: any = {}; // Objeto para almacenar errores específicos
    for (const conf of confPyp) {
      // Verifica la cantidad
      if (conf.conf === "quantity" || conf.conf === "area_quantity") {
        if (!conf.number_units) {
          newErrorMessages[conf.id] = "Ingrese el número de unidades.";
          valid = false;
        }
      }

      // Verifica el área
      if (conf.conf === "area" || conf.conf === "area_quantity") {
        if (!conf.width || !conf.heigth) {
          newErrorMessages[conf.id] = "Ingrese el ancho y el alto en metros.";
          valid = false;
        }
      }

      // Verifica la imagen
      if (!conf.file) {
        newErrorMessages[conf.id] = "La imagen no puede estar vacía.";
        valid = false;
      }

      if (conf.fileValid && !validFileTypes.includes(conf.fileValid.type)) {
        newErrorMessages[conf.id] =
          "Debe subir una imagen o PDF para avanzar .";
        valid = false;
      }
    }

    // Si hay errores, actualiza el estado de errores
    if (!valid) {
      setErrorMessages(newErrorMessages);
    } else {
      setErrorMessages({}); // Limpia los errores si todo es válido
      handleNext(); // Avanza a la siguiente vista
    }
  };
  const validateRequirements = () => {
    const validFileTypes = ["image/jpeg", "application/pdf"];
    const today = new Date().toISOString().split("T")[0]; // Fecha de hoy en formato ISO
    let valid = true; // Variable para determinar la validez
    const newErrorMessages: any = {}; // Objeto para almacenar errores específicos

    for (let requirement of requirements) {
      // Si el campo "check" es falso, validar los otros campos
      if (!requirement.check) {
        // Verifica que las fechas y el archivo no estén vacíos
        if (
          !requirement.date_request ||
          !requirement.date_due ||
          !requirement.file
        ) {
          newErrorMessages[requirement.id] =
            "Complete todos los campos requeridos.";
          valid = false; // Hay un error
        }
        // Validar que la fecha de vencimiento no sea menor que hoy
        if (requirement.date_due < today) {
          newErrorMessages[requirement.id] =
            "La fecha de expiración no puede ser menor al día de hoy.";
          valid = false; // Hay un error
        }
        // Validar que la fecha de solicitud no sea mayor que hoy
        if (requirement.date_request > today) {
          newErrorMessages[requirement.id] =
            "La fecha de expedición no puede ser mayor al día de hoy.";
          valid = false; // Hay un error
        }
        if (
          requirement.fileValid &&
          !validFileTypes.includes(requirement.fileValid.type)
        ) {
          newErrorMessages[requirement.id] = newErrorMessages[requirement.id]
            ? `${
                newErrorMessages[requirement.id]
              } Debe subir una imagen o PDF para avanzar.`
            : "Cargue una imagen."; // Agrega mensaje específico
          valid = false;
        }
        // Verificar si la imagen está cargada

        if (!requirement.file) {
          newErrorMessages[requirement.id] = newErrorMessages[requirement.id]
            ? `${newErrorMessages[requirement.id]} y cargue una imagen.`
            : "Cargue una imagen."; // Agrega mensaje específico
          valid = false; // Hay un error
        }
      }
    }

    // Si hay errores, actualiza el estado de errores
    if (!valid) {
      setTodayError(newErrorMessages); // Actualiza el estado con los mensajes de error
      return false; // Retorna false si hay errores
    } else {
      setTodayError({}); // Limpia los errores si todo es válido
      return true; // Retorna true si todo está bien
    }
  };

  useEffect(() => {
    if (!checkData) {
      if (session) {
        if (session.user.taxpayer_id === "false") {
          router.push("/page/profile/create");
          // } else if (session.user.profile === "true") {
          //   return;
        } else {
          if (!session?.user?.params?.tax_customer_2) {
            router.push("/");
            return;
          }
          const fetchTaxpayer = async () => {
            const data = {
              taxpayer_id: session.user.taxpayer_id,
              taxpayer_session: session.user.taxpayer_session,
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(`${url}/website/profile`, { token });
            if (result) {
              setTaxpayerSession(result.taxpayer_session);
              setTaxpayer(result.taxpayer);
              // setAssocTaxpayer(result.taxpayer_session);
            }
            // const result_data = await fetchData(`${url}/website/rate/request`, {
            //   token,
            // });
            // if (result_data) {
            //   // console.log(result_data.data);
            //   setByProperty(result_data.data.patents_pp);
            //   setByLae(result_data.data.patents_pic);
            //   setByVehivle(result_data.data.patents_veh);
            // }
          };
          const fetchRecord = async () => {
            const storedRecord = getFromLocalStorage(`pypRecord`);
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
                  pyp_id: storedRecord,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/request/publicity/blurb/record`,
                  { token }
                );
                if (result) {
                  saveRecordValues(result);
                }
              } else if (storedRecord !== record_id) {
                const data = {
                  pyp_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/request/publicity/blurb/record`,
                  { token }
                );
                if (result) {
                  saveRecordValues(result);
                  saveToLocalStorage(`pypRecord`, record_id);
                }
              } else {
                const data = {
                  pyp_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/request/publicity/blurb/record`,
                  { token }
                );
                if (result) {
                  saveRecordValues(result);
                  saveToLocalStorage(`pypRecord`, record_id);
                }
              }
            } else {
              const data = {
                pyp_id: getId(),
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/request/publicity/blurb/record`,
                { token }
              );
              if (result) {
                saveRecordValues(result);
                saveToLocalStorage(`pypRecord`, getId());
              }
            }
          };
          fetchTaxpayer();
          fetchRecord();
        }
      }
    }
  }, [checkData, session, router, url, secretKey, getId, state.value]);
  const saveRecordValues = (result: any) => {
    setCheckData(true);
    setCode(result.data.code);
    setStatePic(result.data.state);
    setSubStateDict(result.data.sub_state_dict);
    setConditionDict(result.data.condition_dict);
    setRequerimentDict(result.data.requeriment_dict);
    setTypeTaxpayer(result.data.type_association);
    setAssocTaxpayer(result.data.taxpayer_asso);
    setByProperty(result.data.records.patents_pp);
    setByLae(result.data.records.patents_pic);
    setByVehivle(result.data.records.patents_veh);
    setLat(result.data.lat);
    setLon(result.data.lng);

    switch (result.data.type_association) {
      case "by_taxpayer":
        setTextoLabel("Contribuyente");
        setRecords([]);
        break;
      case "patent_industry_commerce_id":
        setTextoLabel(" Licencia de Actividades Económicas");
        setRecords(result.data.records.patents_pic);
        break;
      case "patent_property_id":
        setTextoLabel(" Inmuebles Urbanos y Periurbanos");
        setRecords(result.data.records.patents_pp);
        break;
      case "patent_vehicle_id":
        setTextoLabel(" Vehículos");
        setRecords(result.data.records.patents_veh);
        break;
      default:
        setTextoLabel("Tipo de Tasa");
    }

    setLicencia(result.data.record_id);
    setParish(result.data.parish_id);
    setSector(result.data.sector);
    setStreet(result.data.street);
    setBuilding(result.data.building);
    setHomeNumber(result.data.house);
    setLat(result.data.lat);
    setLon(result.data.lng);
    setModality(result.data.modality);
    setConfPyp(result.data.confs);
    setRequirements(result.data.requirements);
  };

  useEffect(() => {
    if (municipality) {
      const fetchParishes = async () => {
        const result = await fetchData(`${url}/website/get/parish`, {
          params: { municipality_id: municipality },
        });
        if (result) {
          setParishes(result.parishes);
        }
      };
      fetchParishes();
    }
  }, [url, municipality]);

  useEffect(() => {
    if (modalitys.length === 0) {
      const fetchModalitys = async () => {
        const result = await fetchData(`${url}/search/modality/pyp`, {});
        if (result) {
          setModalitys(result.modalitys);
        }
      };
      fetchModalitys();
    }
  }, [url, modalitys]);

  useEffect(() => {
    if (modality) {
      const fetchTypePyp = async () => {
        const data = {
          modality,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/search/type/pyp`, { token });
        if (result) {
          setTypePyps(result.confPyp);
        }
      };
      fetchTypePyp();
    }
  }, [url, secretKey, modality]);

  useEffect(() => {
    const fetchTownhall = async () => {
      const result = await fetchData(`${url}/website/get/townhall`, {});
      if (result) {
        setTownhall(result.data);
        setMunicipality(result.data.municipality_id);
      }
    };
    fetchTownhall();
  }, [url]);

  const handleButtonClick = (
    e: React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    e.preventDefault();
    if (selectRef.current) {
      setConfPyp([]);
    }
  };

  function getModalPyP() {
    setShowModalPyP(true);
  }

  const handleAddAssoc = async (assoc: Assoc) => {
    setIsLoading(true);
    setByProperty([]);
    setByLae([]);
    setByVehivle([]);
    setAssocTaxpayer({
      id: assoc.id,
      rif: assoc.rif,
      name: assoc.name,
    });
    const data = {
      taxpayer_session: assoc.id,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result_data = await fetchData(`${url}/website/rate/request`, {
      token,
    });
    if (result_data) {
      // console.log(result_data.data);

      setByProperty(result_data.data.patents_pp);
      setByLae(result_data.data.patents_pic);
      setByVehivle(result_data.data.patents_veh);
    }
    setIsLoading(false);
  };

  const handleLocationChange = (newLat: number, newLon: number) => {
    setLat(newLat);

    setLon(newLon);
  };

  const handleHomeNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setHomeNumber(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setHomeNumberError("");
    }
  };

  const handleCheckboxChange = (
    id: number,

    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const isChecked = event.target.checked;
    setRequirements((prevRequirements) =>
      prevRequirements.map((requirement) =>
        requirement.id === id
          ? {
              ...requirement,
              check: isChecked,
              date_due: "",
              date_request: "",
              file: null,
              // check: event.target.checked,
              have_it: event.target.checked ? 1 : 0,
            }
          : requirement
      )
    );
  };

  const handleStreetChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setStreet(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setStreetError("");
    }
  };

  const handleParishChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setParish(valor);
    setSector("");
    setStreet("");
    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setParishError("");
    }
  };

  const handleSectorChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setSector(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setSectorError("");
    }
  };

  const handleBuildingChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setBuilding(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setBuildingError("");
    }
  };

  const handleModal = () => {
    setShowModal(!showModal);
  };

  const handleLicenciaChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setLicencia(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setLicenciaError("");
    }
  };

  const handleTypePypChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setTypePyp(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setTypePypError("");
    }
  };

  function getModalRequest() {
    setShowModalRequest(true);
  }

  function getModalReverse() {
    setShowModalReverse(true);
  }

  const handleButnChange = (event: ChangeEvent<HTMLButtonElement>) => {
    const valor = event.target.value;
    setButn(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor) {
      setButnError("");
    }
  };

  const handleTypeTaxpayerChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setTypeTaxpayer(valor);
    setLicencia("");

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setTypeTaxpayerError("");
    }

    switch (event.target.value) {
      case "by_taxpayer":
        setTextoLabel("Contribuyente");
        setRecords([]);
        break;
      case "patent_industry_commerce_id":
        setTextoLabel(" Licencia de Actividades Económicas");
        setRecords(byLae);
        break;
      case "patent_property_id":
        setTextoLabel(" Inmuebles Urbanos y Periurbanos");
        setRecords(byProperty);
        break;
      case "patent_vehicle_id":
        setTextoLabel(" Vehículos");
        setRecords(byVehicle);
        break;
      default:
        setTextoLabel("Tipo de Tasa");
    }
  };

  const handleModalityChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setModality(valor);
    setTypePyp("");
    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setModalityError("");
    }
  };
  function base64ToFile(
    base64: string,
    filename: string,
    mimeType: string
  ): File {
    // Convierte la cadena base64 en un Blob
    const byteString = atob(base64);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: mimeType });

    // Convierte el Blob en un objeto File
    return new File([blob], filename, { type: mimeType });
  }
  const addConfPyp = async (id: number) => {
    setIsLoading(true);

    // Verificar si el id ya existe en la lista confPyp
    const exists = confPyp.some((conf) => conf.id === id);

    // Si ya existe, no hacer nada
    if (exists) {
      setButnError("No se pueden añadir dos registros iguales.");
      setIsLoading(false);
      return;
    }

    const data = {
      conf: id,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result_data = await fetchData(`${url}/search/conf/pyp`, {
      token,
    });

    if (result_data) {
      const exists_modality = confPyp.some(
        (conf) => conf.modality_id !== result_data.confPyp.modality_id
      );
      if (exists_modality) {
        setButnError("No se pueden añadir diferentes tipos de modalidad.");
        setIsLoading(false);
        return;
      }
      for (let index = 0; index < result_data.length; index++) {
        const requirement = result_data[index];
        if (requirement.attachment_id) {
          requirement.file = base64ToFile(
            requirement.binary,
            requirement.filename,
            requirement.filetype
          );
        }
      }
    }
    if (result_data) {
      setConfPyp([
        ...confPyp,
        {
          id: result_data.confPyp.id,
          modality_id: result_data.confPyp.modality_id,
          register_type_pyp_id: result_data.confPyp.type_id,
          name: result_data.confPyp.name,
          conf: result_data.confPyp.dimension,
          number_units: 0,
          heigth: 0,
          width: 0,
          tmp: "",
          photo: "",
          file: "",
          new: true,
          have_it: true,
        },
      ]);

      // Check if the record has already been added
      if (!addedRecords.includes(id)) {
        setAddedRecords([...addedRecords, id]);
        // Clear error if it was showing
        setButnError("");
      } else {
        setButnError("No se pueden añadir dos registros iguales.");
      }
    }

    setIsLoading(false);
  };

  const removeConfPyp = (id: number) => {
    // Filtrar la lista para excluir el objeto con el id dado
    const updatedConfPyp = confPyp.filter((conf) => conf.id !== id);
    setAddedRecords((prevRecords) =>
      prevRecords.filter((recordId) => recordId !== id)
    );
    // Actualizar el estado con la lista filtrada
    setConfPyp(updatedConfPyp);
  };

  const handleInputChange = (
    id: number,
    field: keyof Conf,
    value: string | number
  ) => {
    // if (
    //   (field === "quantity" || field === "width" || field === "height") &&
    //   !value
    // ) {
    //   setErrors((prevErrors) => ({
    //     ...prevErrors,
    //     [field]: "Este campo es requerido",
    //   }));
    // } else {
    //   setErrors((prevErrors) => ({
    //     ...prevErrors,
    //     [field]: undefined, // Limpiar el error si el campo no está vacío
    //   }));
    // }

    // Actualizar el estado de confPyp con el nuevo valor
    setConfPyp((prevState) =>
      prevState.map((conf) =>
        conf.id === id
          ? {
              ...conf,
              [field]: typeof value === "string" ? parseFloat(value) : value,
            }
          : conf
      )
    );
  };
  function getModalAlert() {
    setShowModalAlert(true);
  }

  const handleDownloadPdf = () => {
    const data = {
      record_id: getFromLocalStorage(`pypRecord`),
    };

    const token = jwt.sign(data, `${secretKey}`);

    var downloadUrl = `${url}/website/request/publicity/blurb/reportpdf/${token}`;
    var link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank"; // Abre el enlace en una nueva pestaña
    document.body.appendChild(link);
    link.click();
    // Elimina el enlace del DOM después de la descarga
    document.body.removeChild(link);
  };

  // Función para manejar cambios en el archivo
  const handleFileChange = async (
    id: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setIsLoading(true);
    // const newErrorMessages: any = {};
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const value = event.target.files[0].name;
      const formData = new FormData();
      formData.append("name", "attachment");
      formData.append("file", file ?? "");
      formData.append("mimetype", file?.type ?? "");
      formData.append("res_model", "tc.type.publicity.and.blurb");

      // Validar el tipo de archivo
      const validFileTypes = ["image/jpeg", "image/png", "application/pdf"];
      let errorFile = document.getElementById(
        `error-file-${id}`
      ) as HTMLInputElement;
      if (!validFileTypes.includes(file.type)) {
        errorFile.innerText = "Debe subir una imagen o archivo PDF";
        setIsLoading(false);
        setConfPyp((prevState) =>
          prevState.map((conf) =>
            conf.id === id
              ? {
                  ...conf,
                  fileValid: null,
                  file: "",
                  photo: "",
                  tmp: "",
                }
              : conf
          )
        );

        return;
      } else if (["image/jpeg", "image/png"].includes(file.type)) {
        if (file.size > 3000000) {
          errorFile.innerText = "Las imagenes no pueden pesar mas de 3 MB";
          setIsLoading(false);
          setConfPyp((prevState) =>
            prevState.map((conf) =>
              conf.id === id
                ? {
                    ...conf,
                    fileValid: null,
                    file: "",
                    photo: "",
                    tmp: "",
                  }
                : conf
            )
          );

          return;
        }
      } else {
        if (file.size > 5000000) {
          errorFile.innerText = "Los archivos PDF no pueden pesar mas de 5 MB";
          setIsLoading(false);
          setConfPyp((prevState) =>
            prevState.map((conf) =>
              conf.id === id
                ? {
                    ...conf,
                    fileValid: null,
                    file: "",
                    photo: "",
                    tmp: "",
                  }
                : conf
            )
          );

          return;
        }
      }
      errorFile.innerText = "";
      // setErrorMessages({});

      try {
        const response = await axios.post(
          `${url}/website/tmp/attachment-pyp`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );

        let binary = "";

        if (file) {
          binary = await convertFileToBase64(file);
        }

        if (response.data.id) {
          setConfPyp((prevState) =>
            prevState.map((conf) =>
              conf.id === id
                ? {
                    ...conf,
                    fileValid: file,
                    file: value,
                    photo: binary,
                    tmp: response.data.id,
                  }
                : conf
            )
          );
        }
      } catch (error) {
        // setErrorMessages((prev) => ({ ...prev, [id]: null }));
        console.error("Error fetching data:", error);
        setIsLoading(false);
        return;
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    console.log("Conf Pyp updated:", confPyp);
  }, [confPyp]);

  const handleDateChange = (
    id: number,
    field: "date_request" | "date_due",
    value: string
  ) => {
    setRequirements((prevRequirements) =>
      prevRequirements.map((requirement) =>
        requirement.id === id ? { ...requirement, [field]: value } : requirement
      )
    );
  };

  const handleFileChangeReq = async (
    id: number,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setIsLoading(true);
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const value = event.target.files[0].name;
      const formData = new FormData();
      formData.append("name", "attachment");
      formData.append("file", file ?? "");
      formData.append("mimetype", file?.type ?? "");
      formData.append("res_model", "tc.requeriments.publicity.and.blurb");

      const validFileTypes = ["image/jpeg", "application/pdf"];
      let errorFile = document.getElementById(
        `error-file-${id}`
      ) as HTMLInputElement;

      if (!validFileTypes.includes(file.type)) {
        errorFile.innerText = "Debe subir una imagen o archivo PDF";
        setIsLoading(false);
        setRequirements((prevState) =>
          prevState.map((conf) =>
            conf.id === id
              ? {
                  ...conf,
                  fileValid: null,
                  file: null,
                  photo: "",
                  tmp: "",
                }
              : conf
          )
        );

        return;
      } else if (["image/jpeg", "image/png"].includes(file.type)) {
        if (file.size > 3000000) {
          errorFile.innerText = "Las imagenes no pueden pesar mas de 3 MB";
          setIsLoading(false);
          setRequirements((prevState) =>
            prevState.map((conf) =>
              conf.id === id
                ? {
                    ...conf,
                    fileValid: null,
                    file: null,
                    photo: "",
                    tmp: "",
                  }
                : conf
            )
          );

          return;
        }
      } else {
        if (file.size > 5000000) {
          errorFile.innerText = "Los archivos PDF no pueden pesar mas de 5 MB";
          setIsLoading(false);
          setRequirements((prevState) =>
            prevState.map((conf) =>
              conf.id === id
                ? {
                    ...conf,
                    fileValid: null,
                    file: null,
                    photo: "",
                    tmp: "",
                  }
                : conf
            )
          );

          return;
        }
      }
      errorFile.innerText = "";

      try {
        const response = await axios.post(
          `${url}/website/tmp/attachment-pyp`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
          }
        );
        if (!file) {
          console.error("No file selected");
          return;
        }

        if (response.data) {
          setRequirements((prevState) =>
            prevState.map((conf) =>
              conf.id === id
                ? {
                    ...conf,
                    file: file,
                    file_name: value,
                    photo: value,
                    tmp: response.data.id,
                  }
                : conf
            )
          );
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setIsLoading(false);
        return;
      }
    }
    setIsLoading(false);
  };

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

  useEffect(() => {
    console.log("Pyp requirements updated:", requirements);
  }, [requirements]);

  useEffect(() => {
    // Limpia los errores al cambiar modalidades o tipos
    setModalityError("");
    setTypePypError("");
    setButnError("");
  }, [modality, typePyp, addedRecords]);

  const createPyp = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const storedRecord = getFromLocalStorage(`pypRecord`);

    const data = {
      pyp_id: storedRecord,
      user_id: session.user.user_id,
      taxpayer_id: session.user.taxpayer_session,
      type_association: typeTaxpayer,
      parish_id: parish,
      sector: sector,
      street: street,
      building: building,
      house: homeNumber,
      lat: lat,
      lng: lon,
      record_id: licencia,
      taxpayer_associates_id: assocTaxpayer?.id,
      modality_pyp_id: modality,
      type_publicity_blurb_ids: confPyp,
      requeriments_publicity_blurb_ids: requirements,
      website: true,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/request/publicity/blurb/write`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const res = await JSON.parse(response.data.result);
      if (res.status) {
        console.log("Funciona");
        router.push("/page/publicityBlurb");
        setIsLoading(false);
      } else {
        console.error(res.error);
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  if (!taxpayer) {
    return <LoadingOverlay />;
  }

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }
  if (!townhallData) {
    return <LoadingOverlay />;
  }

  if (!assocTaxpayer) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <div className=" flex flex-col items-center justify-center">
        <form onSubmit={createPyp}>
          {isLoading && <Carga />}
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20">
                <NameTaxpayer data={taxpayerSession} />
                <div className=" bg-gray-100 container shadow-lg rounded-lg p-1 m-4 w-[20rem] sm:w-[80rem] md:w-[80rem]">
                  <div className=" flex  mt-2 sm:mt-5 md:mt-10 mb items-center mx-2 sm:mx-2 md:mx-20 ">
                    <a href="/page/publicityBlurb">
                      <div className="icono-grande mr-2 sm:mr-8 md:mr-8">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer w-6 h-6 sm:w-10 sm:h-10 md:w-10 md:h-10"
                        />
                      </div>
                    </a>
                    <div className="w-16 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20  ">
                      <CircularProgressbar
                        value={(currentStep / totalSteps) * 100}
                        text={`${currentStep} de ${steps}`}
                        styles={{
                          path: {
                            // Path color
                            stroke: `#57708c`,
                          },
                          text: {
                            // Text color
                            fill: "#57708c",
                            // Text size
                            fontSize: "22px",
                          },
                        }}
                      />
                    </div>
                    <h1 className="font-bold md:text-2xl sm:text-xl text-sm  text-blue-900 opacity-80  ml-4 sm:ml-8 md:ml-8">
                      Solicitud de publicidad y propaganda {code}
                    </h1>
                  </div>
                  <div
                    id="current1"
                    className={currentStep === 1 ? "visible " : "hidden"}
                  >
                    <div className="border-t border-gray-300 mt-2 pt-3 "></div>
                    <div className=" ">
                      <div className="flex justify-between mx-5">
                        <div className="flex-container  space-x-1">
                          <div
                            className="justify-start mx-auto text-white text-xs py-0 px-3 rounded-full"
                            style={{
                              backgroundColor:
                                statePic === "approved" ? "#3cb521" : "#999999",
                            }}
                          >
                            {statePic in states &&
                              states[statePic as keyof typeof states]}
                          </div>

                          {statePic === "approved" && (
                            <>
                              <div className="justify-start mx-auto bg-lime-650 text-white text-xs py-0 px-3 rounded-full">
                                {subStateDict}
                              </div>

                              <div className="justify-start mx-auto bg-lime-650 text-white text-xs py-0 px-3 rounded-full">
                                {requerimentDict}
                              </div>

                              <div className=" flex flex-col  mx-auto bg-red-700 text-white text-xs py-0 px-3 rounded-full">
                                {conditionDict}
                              </div>
                            </>
                          )}
                        </div>
                        <div className="col-span-12 md:col-span-4   hidden md:block sm:block justify-center mb-4 md:mb-0 text-xs sm:text-2xl md:text-2xl text-slate-600 font-montserrat">
                          Datos Generales
                        </div>

                        <div className="col-span-12 -mt-2 sm:-mt-0 md:-mt-0 md:col-span-4 flex justify-end space-x-2 ">
                          {statePic === "draft" && (
                            <>
                              <button
                                hidden={showEdit}
                                type="button"
                                className="justify-center py-1 mr-2 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg "
                                onClick={() => {
                                  setIsEditing(true);

                                  setShowEdit(true);
                                }}
                              >
                                <p className="flex-1 justify-center text-xs sm:text-sm md:text-base">
                                  <b>EDITAR</b>
                                </p>
                              </button>
                              <button
                                hidden={!showEdit}
                                type="button"
                                className="justify-center py-1 px-1 mr-2 border-red-700 border-2 text-red-700 hover:bg-red-700 hover:text-white font-montserrat rounded-lg "
                                onClick={() => {
                                  setIsEditing(false);

                                  setShowEdit(false);

                                  location.reload();
                                }}
                              >
                                <p className="flex-1 justify-center text-xs sm:text-sm md:text-base ">
                                  <b>CANCELAR</b>
                                </p>
                              </button>
                            </>
                          )}

                          {statePic === "approved" && (
                            <>
                              <button
                                hidden={showEdit}
                                type="button"
                                className="justify-center py-1 mr-2 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg "
                                onClick={() => {
                                  setIsEditing(true);
                                  setCurrentStep(5);
                                  setShowEdit(true);
                                }}
                              >
                                <p className="flex-1 justify-center text-xs sm:text-sm md:text-base">
                                  <b> ACTUALIZAR REQUISITOS </b>
                                </p>
                              </button>
                              <button
                                hidden={!showEdit}
                                type="button"
                                className="justify-center py-1 px-1 mr-2 border-red-700 border-2 text-red-700 hover:bg-red-700 hover:text-white font-montserrat rounded-lg "
                                onClick={() => {
                                  setIsEditing(false);
                                  console.log(requirements);

                                  setShowEdit(false);

                                  location.reload();
                                }}
                              >
                                <p className="flex-1 justify-center text-xs sm:text-sm md:text-base ">
                                  <b>CANCELAR</b>
                                </p>
                              </button>

                              <button
                                type="button"
                                hidden={showEdit}
                                onClick={() => handleDownloadPdf()}
                                className="justify-center py-1  mr-20 px-2 border-blue-300 border-2 text-blue-300 font-montserrat rounded-lg hover:bg-blue-300 hover:text-white"
                              >
                                <p className="flex-1 justify-center text-xs sm:text-sm md:text-base">
                                  <b>IMPRIMIR</b>
                                </p>
                              </button>
                            </>
                          )}

                          {statePic === "draft" && (
                            <button
                              hidden={showEdit}
                              type="button"
                              className="justify-center py-1  mr-20 px-2 border-blue-300 border-2 text-blue-300 font-montserrat rounded-lg hover:bg-blue-300 hover:text-white"
                              onClick={getModalRequest}
                            >
                              <p className="flex-1 justify-center text-xs sm:text-sm md:text-base">
                                <b>SOLICITAR</b>
                              </p>
                            </button>
                          )}

                          <ModalRequestReverse
                            route={"/website/request/publicity/blurb/solicitud"}
                            id={getFromLocalStorage(`pypRecord`)}
                            msj={`Estimado contribuyente, una vez oprima el botón “Declarar” su
                          solicitud cambiará al estatus “En Solicitud” y se generará un
                          recibo que deberá pagar para que su licencia pase al estatus “En
                          Evaluación”. Si requiere cancelar el trámite solo podrá hacerlo
                          mientras se encuentre en el estatus “En Solicitud”, ingresando a
                          la licencia y presionando el botón “Cancelar Solicitud”. Una vez
                          el trámite se encuentre en el estatus “En Evaluación” no podrá ser
                          editado ni cancelado.`}
                            strButton={`Declarar`}
                            isVisible={showModalRequest}
                            onClose={() => setShowModalRequest(false)}
                          />

                          {statePic === "request" && (
                            <button
                              hidden={showEdit}
                              type="button"
                              className="justify-center py-1   px-2 border-red-500 border-2 text-red-500 hover:bg-red-500 hover:text-white  font-montserrat rounded-lg "
                              onClick={getModalReverse}
                            >
                              <p className="flex-1 justify-center text-xs sm:text-sm md:text-base">
                                <b>CANCELAR SOLICITUD</b>
                              </p>
                            </button>
                          )}
                          <ModalRequestReverse
                            route={"/website/request/publicity/blurb/reverse"}
                            id={getFromLocalStorage(`pypRecord`)}
                            msj={`Estimado contribuyente ¿Está seguro de que desea cancelar su solicitud? En caso afirmativo oprima el botón “Aceptar”. Al realizar esta operación su registro volverá al estatus “Borrador”. Para que posteriormente su solicitud pueda ser evaluada para aprobación deberá volver a presionar el botón “Solicitar” y pagar el recibo correspondiente.`}
                            strButton={`Aceptar`}
                            isVisible={showModalReverse}
                            onClose={() => setShowModalReverse(false)}
                          />
                        </div>
                      </div>
                      <div className="col-span-12 md:col-span-4 flex md:hidden sm:hidden justify-center mb-0 mt-2 md:mb-0 text-xs sm:text-2xl md:text-2xl text-slate-600 font-montserrat">
                        Datos Generales
                      </div>

                      <div className="border-t-2"></div>
                      <div className="mx-auto container">
                        <div className="flex mb-5  mt-2 justify-center gap-20 items-center">
                          <div className="flex ">
                            <div className="sm:text-sm md:text-xl text-xs text-center text-blue-900 opacity-80 mx-2 sm:mx-8 md:mx-28">
                              Contribuyente Solicitante
                            </div>
                          </div>
                          <h1 className="font-medium mr-auto sm:text-sm md:text-xl text-xs text-blue-900 opacity-80">
                            {taxpayerSession.name}
                          </h1>
                        </div>
                        <div className="flex mb-10 ml-0 justify-start gap-20 items-center">
                          <div className="flex ">
                            <div className="sm:text-sm md:text-xl text-xs text-center text-blue-900 opacity-80 mx-2 sm:mx-8 md:mx-28">
                              Contribuyente Asociado
                            </div>
                          </div>
                          <h1 className="font-medium  ml-2 sm:text-sm md:text-xl text-xs text-blue-900 opacity-80">
                            {assocTaxpayer.name}
                          </h1>
                          <div className="  hidden sm:block md:block ml-4 mt-3 items-end justify-end">
                            <button
                              type="button"
                              onClick={getModalPyP}
                              className="text-white bg-blue-400 -ml-20  font-medium rounded-full text-xs px-2 py-2 text-center  mb-4   "
                            >
                              <b>Cambiar Contribuyente asociado</b>
                            </button>

                            <ModalPyP
                              isVisible={showModalPyP}
                              onClose={() => setShowModalPyP(false)}
                              onAddAssoc={handleAddAssoc}
                            />
                          </div>
                        </div>
                        <div className="  flex  -mt-8 items-start justify-start sm:hidden md:hidden">
                          <button
                            type="button"
                            onClick={getModalPyP}
                            className="text-white bg-blue-400   font-medium rounded-full text-xs px-2 py-2 text-center  mb-4   "
                          >
                            <b>Cambiar Contribuyente asociado</b>
                          </button>

                          <ModalPyP
                            isVisible={showModalPyP}
                            onClose={() => setShowModalPyP(false)}
                            onAddAssoc={handleAddAssoc}
                          />
                        </div>
                      </div>

                      <div className="border-t border-gray-300 mt-2 pt-5 mx-20"></div>
                      <div
                        className="bg-green-100 border mx-2 sm:mx-2 md:mx-20 border-green-400 text-green-700 px-4 py-3 rounded-xl relative mb-7"
                        role="alert"
                      >
                        <span className="block  text-center justify-center text-xs sm:text-xs md:text-sm">
                          Seleccione el tipo de Asociación para su publicidad y
                          propaganda.
                        </span>
                      </div>
                      <div className="mx-2 sm:mx-2 md:mx-28">
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 md:text-xl sm:text-sm text-sm font-montserrat">
                              Asociado
                            </label>
                          </div>
                          <div className="w-2/3">
                            <select
                              className="w-full md:text-2xl sm:text-sm text-sm colorInput bg-opacity-30 bg-stone-400 placeholder:text-blue-900 pl-5 md:pl-10 sm:pl-5 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                              name="typeTaxpayer"
                              value={typeTaxpayer}
                              onChange={handleTypeTaxpayerChange}
                              disabled={!showEdit || statePic === "approved"}
                            >
                              <option value="" disabled>
                                Seleccione
                              </option>
                              <option value="by_taxpayer">
                                Por Contribuyente
                              </option>
                              <option value="patent_industry_commerce_id">
                                Por Licencia de Actividades Económicas
                              </option>
                              <option value="patent_property_id">
                                Por Inmuebles Urbanos y Periurbanos
                              </option>
                              <option value="patent_vehicle_id">
                                Por Vehículos
                              </option>
                            </select>
                          </div>
                        </div>
                        {typeTaxpayerError && (
                          <p className="text-red-600  flex justify-center ml-20">
                            {typeTaxpayerError}
                          </p>
                        )}
                        {typeTaxpayer && typeTaxpayer !== "by_taxpayer" && (
                          <div className="flex items-center mb-5">
                            <div className="w-1/3 text-left pr-5">
                              <label className="text-blue-900 md:text-xl sm:text-sm text-sm font-montserrat">
                                {textoLabel}
                              </label>
                            </div>
                            <div className="w-2/3">
                              <select
                                className="w-full md:text-2xl sm:text-sm text-sm colorInput bg-opacity-30 bg-stone-400 placeholder:text-blue-900 pl-5 md:pl-10 sm:pl-5 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                                name="licencia"
                                value={licencia}
                                onChange={handleLicenciaChange}
                                disabled={!showEdit || statePic === "approved"}
                              >
                                <option value="" disabled>
                                  seleccione una opción
                                </option>
                                {records.map((record) => (
                                  <option key={record.id} value={record.id}>
                                    {record.code}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}
                        {licenciaError && (
                          <p className="text-red-600  flex justify-center ml-20">
                            {licenciaError}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    id="current2"
                    className={currentStep === 2 ? "visible " : "hidden"}
                  >
                    <div className="border-t border-gray-300 mx-1 mt-2  "></div>

                    <div className="flex flex-col  items-center justify-center">
                      <div className="mx-2 sm:mx-2 md:mx-20">
                        <div className=" relative items-start justify-center w-full top-0 ">
                          <div className="text-sm sm:text-2xl md:text-2xl flex justify-center text-slate-600 font-montserrat mx-auto md:ml-16 lg:ml-5 my-2">
                            Ubicación de la publicidad y propaganda
                          </div>
                          <div className="border-t border-gray-300  mt-2 -mx-2 mb-2 "></div>
                        </div>
                      </div>
                      <div className="mx-2 sm:mx-2 md:mx-20">
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 sm:text-xl md:text-xl text-sm font-montserrat">
                              Estado
                            </label>
                          </div>
                          <div className="w-2/3">
                            <h1 className="font-medium sm:text-xl md:text-xl text-sm text-blue-900 opacity-80 float-left">
                              {townhallData?.state}
                            </h1>
                          </div>
                        </div>
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 sm:text-xl md:text-xl text-sm font-montserrat">
                              Municipio
                            </label>
                          </div>
                          <div className="w-2/3">
                            <h1 className="font-medium sm:text-xl md:text-xl text-sm text-blue-900 opacity-80 float-left">
                              {townhallData?.municipality}
                            </h1>
                          </div>
                        </div>
                        <div className="border-t border-gray-300 mt-3 pt-5"></div>
                        {renderSelect({
                          label: "Parroquia",
                          name: "parish",
                          value: parish,
                          onChange: handleParishChange,
                          options: parishes,
                          disabled: !showEdit || statePic === "approved",
                          required: true,
                          error: parishError,
                        })}

                        {renderInput({
                          label: "Sector",
                          name: "sector",
                          value: sector,
                          readOnly: false,
                          onChange: handleSectorChange,
                          type: "text",
                          uppercase: false,
                          required: true,
                          placeholder: "Centro",
                          disabled: !showEdit || statePic === "approved",
                          error: sectorError,
                        })}

                        {renderInput({
                          label: "Calle / avenida",
                          name: "CalleAvenida",
                          value: street,
                          readOnly: false,
                          onChange: handleStreetChange,
                          type: "text",
                          uppercase: false,
                          required: true,
                          disabled: !showEdit || statePic === "approved",
                          placeholder: "Calle Bolivar / Av.Bolivar",
                          error: streetError,
                        })}

                        {renderInput({
                          label: "Edif/Local/Casa",
                          name: "building",
                          value: building,
                          readOnly: false,
                          onChange: handleBuildingChange,
                          type: "text",
                          uppercase: false,
                          required: true,
                          disabled: !showEdit || statePic === "approved",
                          placeholder: "Edificio / Local  /Casa ",
                          error: buildingError,
                        })}

                        {renderInput({
                          label: "Número Edif/Local/Casa",
                          name: "home_number",
                          value: homeNumber,
                          readOnly: false,
                          onChange: handleHomeNumberChange,
                          type: "text",
                          uppercase: false,
                          required: true,
                          disabled: !showEdit || statePic === "approved",
                          placeholder: " Edificio N°23 /Local N°48 /Casa N°126",
                          error: homeNumberError,
                        })}
                      </div>
                    </div>
                  </div>
                  <div
                    id="current3"
                    className={currentStep === 3 ? "visible" : "hidden"}
                  >
                    <div className="border-t border-gray-300  mt-2 md:mx-20 mx-2 -mb-2 "></div>

                    <div className="text-sm sm:text-2xl md:text-2xl flex justify-center text-slate-600 font-montserrat mx-auto md:ml-16 lg:ml-5 my-4">
                      Ubicación geográfica
                    </div>
                    <div className="border-t border-gray-300 -mt-2 mx-2 md:mx-20 mb-4 "></div>
                    <MyMap
                      onLocationChange={handleLocationChange}
                      initialLat={lat}
                      initialLon={lon}
                      active={isEditing}
                    />
                  </div>

                  <div
                    id="current4"
                    className={currentStep === 4 ? "visible" : "hidden"}
                  >
                    <div className="border-t border-gray-300 mt-5 pt-5"></div>

                    <div className="flex items-center mb-5">
                      <div className="w-2/3 text-center pr-5">
                        <label className="text-blue-900 sm:text-xl md:text-xl text-sm text-justify font-montserrat">
                          Modalidad publicidad y propaganda
                        </label>
                      </div>
                      <div className="w-2/3 ">
                        <select
                          ref={selectRef}
                          className="w-full md:text-2xl sm:text-sm text-sm colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 pl-5 md:pl-10 sm:pl-5 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                          name="modality"
                          value={modality}
                          onChange={handleModalityChange}
                          disabled={!showEdit || statePic === "approved"}
                        >
                          <option value="" disabled>
                            Seleccione
                          </option>
                          {modalitys.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    {modalityError && (
                      <p className="text-red-600  flex justify-center ml-72">
                        {modalityError}
                      </p>
                    )}
                    <div className="flex items-center mb-5">
                      <div className="w-1/2 text-center pr-5">
                        <label className="text-blue-900 sm:text-xl md:text-xl text-sm text-justify font-montserrat">
                          Tipo de publicidad y Propaganda
                        </label>
                      </div>
                      <div className="w-1/3">
                        <select
                          ref={selectRef}
                          className="w-full md:text-2xl sm:text-sm text-sm colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 pl-5 md:pl-10 sm:pl-5 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                          name="typePyp"
                          value={typePyp}
                          onChange={handleTypePypChange}
                          disabled={!showEdit || statePic === "approved"}
                        >
                          <option value="" disabled>
                            Seleccione
                          </option>
                          {typePyps.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex space-x-2 ml-2 mb-2">
                        <button
                          className="buttons h-10 w-10 sm:h-10 sm:w-10 md:h-10 md:w-10 mt-2"
                          onClick={(e) => handleButtonClick(e)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 69 14"
                            className="svgIcon bin-top"
                          >
                            <g clipPath="url(#clip0_35_24)">
                              <path
                                fill="black"
                                d="M20.8232 2.62734L19.9948 4.21304C19.8224 4.54309 19.4808 4.75 19.1085 4.75H4.92857C2.20246 4.75 0 6.87266 0 9.5C0 12.1273 2.20246 14.25 4.92857 14.25H64.0714C66.7975 14.25 69 12.1273 69 9.5C69 6.87266 66.7975 4.75 64.0714 4.75H49.8915C49.5192 4.75 49.1776 4.54309 49.0052 4.21305L48.1768 2.62734C47.3451 1.00938 45.6355 0 43.7719 0H25.2281C23.3645 0 21.6549 1.00938 20.8232 2.62734ZM64.0023 20.0648C64.0397 19.4882 63.5822 19 63.0044 19H5.99556C5.4178 19 4.96025 19.4882 4.99766 20.0648L8.19375 69.3203C8.44018 73.0758 11.6746 76 15.5712 76H53.4288C57.3254 76 60.5598 73.0758 60.8062 69.3203L64.0023 20.0648Z"
                              ></path>
                            </g>
                            <defs>
                              <clipPath id="clip0_35_24">
                                <rect
                                  fill="white"
                                  height="14"
                                  width="69"
                                ></rect>
                              </clipPath>
                            </defs>
                          </svg>

                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 69 57"
                            className="svgIcon bin-bottom"
                          >
                            <g clipPath="url(#clip0_35_22)">
                              <path
                                fill="black"
                                d="M20.8232 -16.3727L19.9948 -14.787C19.8224 -14.4569 19.4808 -14.25 19.1085 -14.25H4.92857C2.20246 -14.25 0 -12.1273 0 -9.5C0 -6.8727 2.20246 -4.75 4.92857 -4.75H64.0714C66.7975 -4.75 69 -6.8727 69 -9.5C69 -12.1273 66.7975 -14.25 64.0714 -14.25H49.8915C49.5192 -14.25 49.1776 -14.4569 49.0052 -14.787L48.1768 -16.3727C47.3451 -17.9906 45.6355 -19 43.7719 -19H25.2281C23.3645 -19 21.6549 -17.9906 20.8232 -16.3727ZM64.0023 1.0648C64.0397 0.4882 63.5822 0 63.0044 0H5.99556C5.4178 0 4.96025 0.4882 4.99766 1.0648L8.19375 50.3203C8.44018 54.0758 11.6746 57 15.5712 57H53.4288C57.3254 57 60.5598 54.0758 60.8062 50.3203L64.0023 1.0648Z"
                              ></path>
                            </g>
                            <defs>
                              <clipPath id="clip0_35_22">
                                <rect
                                  fill="white"
                                  height="57"
                                  width="69"
                                ></rect>
                              </clipPath>
                            </defs>
                          </svg>
                        </button>

                        <button
                          type="button"
                          onChange={handleButnChange}
                          value={butn}
                          className="text-white bg-slate-500  hidden sm:block md:block font-medium rounded-full text-xs sm:text-xs  md:text-sm px-2 py-2.5 text-center mt-2"
                          onClick={() => {
                            addConfPyp(Number(typePyp));

                            // if (!typePyp) {
                            //   setTypePypError(
                            //     "Tipo de publicidad y Propaganda."
                            //   );
                            //   return; // Evita que el usuario avance si hay errores
                            // }
                            // setTypePypError("");
                          }}
                          disabled={true ? !typePyp : false}
                        >
                          <b>Añadir Registro</b>
                        </button>
                      </div>
                    </div>
                    <div className="-mt-2 mr-20">
                      <button
                        type="button"
                        onChange={handleButnChange}
                        value={butn}
                        className="text-white bg-slate-500   sm:hidden md:hidden font-medium rounded-full text-xs sm:text-xs  md:text-sm px-2 py-2.5 text-center mt-2"
                        onClick={() => {
                          addConfPyp(Number(typePyp));

                          // if (!typePyp) {
                          //   setTypePypError(
                          //     "Tipo de publicidad y Propaganda."
                          //   );
                          //   return; // Evita que el usuario avance si hay errores
                          // }
                          // setTypePypError("");
                        }}
                        disabled={true ? !typePyp : false}
                      >
                        <b>Añadir Registro</b>
                      </button>
                    </div>

                    {butnError && (
                      <p className="text-red-600  flex justify-center">
                        {butnError}
                      </p>
                    )}
                    <div className="border-t border-gray-300 mt-3 pt-5"></div>

                    <div className="overflow-x-auto md:overflow-x-visible">
                      {confPyp.map((conf) => (
                        <div key={conf.id} className="min-w-[800px] md:min-w-0">
                          <label
                            htmlFor={`name-${conf.id}`}
                            className="text-blue-900 text-base mx-12 font-montserrat"
                          >
                            Nombre: {conf.name}
                          </label>
                          <div className="border-t border-gray-300 mt-4 "></div>

                          <div className="flex space-x-2 ml-2 mt-4">
                            {(conf.conf === "quantity" ||
                              conf.conf === "area_quantity") && (
                              <div className="flex flex-col ml-5">
                                <label
                                  htmlFor={`quantity-${conf.id}`}
                                  className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                                >
                                  Número de Unidades
                                </label>
                                <input
                                  type="number"
                                  placeholder="0.000"
                                  id={`quantity-${conf.id}`}
                                  value={conf.number_units || 0}
                                  onChange={(e) => {
                                    handleInputChange(
                                      conf.id,
                                      "number_units",
                                      e.target.value
                                    );
                                    setErrorMessages((prev) => ({
                                      ...prev,
                                      [conf.id]: null,
                                    }));
                                  }}
                                  disabled={
                                    !showEdit || statePic === "approved"
                                  }
                                  className="text-xl px-6 font-medium text-blue-900 input_choice_propagandas rounded-full mt-2 form-control"
                                />
                              </div>
                            )}
                            {(conf.conf === "area" ||
                              conf.conf === "area_quantity") && (
                              <div className="flex space-x-5">
                                <div className="flex flex-col ml-5">
                                  <label
                                    htmlFor={`width-${conf.id}`}
                                    className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                                  >
                                    Ancho en Metros
                                  </label>
                                  <input
                                    type="number"
                                    placeholder="0.000"
                                    id={`width-${conf.id}`}
                                    value={conf.width}
                                    onChange={(e) => {
                                      handleInputChange(
                                        conf.id,
                                        "width",
                                        e.target.value
                                      );
                                      setErrorMessages((prev) => ({
                                        ...prev,
                                        [conf.id]: null,
                                      }));
                                    }}
                                    disabled={
                                      !showEdit || statePic === "approved"
                                    }
                                    className="text-xl px-6 font-medium text-blue-900 input_choice_propagandas rounded-full mt-2 form-control"
                                  />
                                </div>

                                <div className="flex flex-col ml-5">
                                  <label
                                    htmlFor={`height-${conf.id}`}
                                    className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                                  >
                                    Alto en Metros
                                  </label>
                                  <input
                                    type="number"
                                    placeholder="0.000"
                                    id={`heigth-${conf.id}`}
                                    value={conf.heigth}
                                    onChange={(e) => {
                                      handleInputChange(
                                        conf.id,
                                        "heigth",
                                        e.target.value
                                      );
                                      setErrorMessages((prev) => ({
                                        ...prev,
                                        [conf.id]: null,
                                      }));
                                    }}
                                    disabled={
                                      !showEdit || statePic === "approved"
                                    }
                                    className="text-xl px-6 font-medium text-blue-900 input_choice_propagandas rounded-full mt-2 form-control"
                                  />
                                </div>
                              </div>
                            )}
                            <div className="flex flex-col ml-5">
                              <label
                                htmlFor={`file-${conf.id}`}
                                className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                              >
                                Imagen
                              </label>
                              <div className="flex items-center justify-center w-full">
                                <label
                                  htmlFor={`dropzone-file-${conf.id}`}
                                  className="flex flex-col items-center rounded-full justify-center w-60 h-12 border-gray-400 border-dashed cursor-pointer bg-neutral-200"
                                >
                                  {!conf.file && (
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-blue-900 dark:text-blue-900 text-truncate">
                                      {conf.file
                                        ? conf.file
                                        : "Click para subir archivo"}
                                    </div>
                                  )}
                                  {conf.file && (
                                    <p className="text-sm m-1 text-justify text-blue-900 dark:text-blue-900 text-truncate">
                                      {conf.file
                                        ? conf.file
                                        : "Click para subir archivo"}
                                    </p>
                                  )}
                                  <input
                                    id={`dropzone-file-${conf.id}`}
                                    type="file"
                                    accept="image/*,.pdf"
                                    className="hidden"
                                    onChange={(e) => {
                                      handleFileChange(conf.id, e);
                                      setErrorMessages((prev) => ({
                                        ...prev,
                                        [conf.id]: null,
                                      }));
                                    }}
                                    disabled={
                                      !showEdit || statePic === "approved"
                                    }
                                  />
                                </label>

                                {showEdit && (
                                  <div className="flex space-x-2 ml-2 mb-2">
                                    <button
                                      className="buttons h-10 w-10 sm:h-10 sm:w-10 md:h-10 md:w-10 mt-2"
                                      onClick={() => removeConfPyp(conf.id)}
                                      disabled={
                                        !showEdit || statePic === "approved"
                                      }
                                    >
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 69 14"
                                        className="svgIcon bin-top"
                                      >
                                        <g clipPath="url(#clip0_35_24)">
                                          <path
                                            fill="black"
                                            d="M20.8232 2.62734L19.9948 4.21304C19.8224 4.54309 19.4808 4.75 19.1085 4.75H4.92857C2.20246 4.75 0 6.87266 0 9.5C0 12.1273 2.20246 14.25 4.92857 14.25H64.0714C66.7975 14.25 69 12.1273 69 9.5C69 6.87266 66.7975 4.75 64.0714 4.75H49.8915C49.5192 4.75 49.1776 4.54309 49.0052 4.21305L48.1768 2.62734C47.3451 1.00938 45.6355 0 43.7719 0H25.2281C23.3645 0 21.6549 1.00938 20.8232 2.62734ZM64.0023 20.0648C64.0397 19.4882 63.5822 19 63.0044 19H5.99556C5.4178 19 4.96025 19.4882 4.99766 20.0648L8.19375 69.3203C8.44018 73.0758 11.6746 76 15.5712 76H53.4288C57.3254 76 60.5598 73.0758 60.8062 69.3203L64.0023 20.0648Z"
                                          ></path>
                                        </g>
                                        <defs>
                                          <clipPath id="clip0_35_24">
                                            <rect
                                              fill="white"
                                              height="14"
                                              width="69"
                                            ></rect>
                                          </clipPath>
                                        </defs>
                                      </svg>

                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 69 57"
                                        className="svgIcon bin-bottom"
                                      >
                                        <g clipPath="url(#clip0_35_22)">
                                          <path
                                            fill="black"
                                            d="M20.8232 -16.3727L19.9948 -14.787C19.8224 -14.4569 19.4808 -14.25 19.1085 -14.25H4.92857C2.20246 -14.25 0 -12.1273 0 -9.5C0 -6.8727 2.20246 -4.75 4.92857 -4.75H64.0714C66.7975 -4.75 69 -6.8727 69 -9.5C69 -12.1273 66.7975 -14.25 64.0714 -14.25H49.8915C49.5192 -14.25 49.1776 -14.4569 49.0052 -14.787L48.1768 -16.3727C47.3451 -17.9906 45.6355 -19 43.7719 -19H25.2281C23.3645 -19 21.6549 -17.9906 20.8232 -16.3727ZM64.0023 1.0648C64.0397 0.4882 63.5822 0 63.0044 0H5.99556C5.4178 0 4.96025 0.4882 4.99766 1.0648L8.19375 50.3203C8.44018 54.0758 11.6746 57 15.5712 57H53.4288C57.3254 57 60.5598 54.0758 60.8062 50.3203L64.0023 1.0648Z"
                                          ></path>
                                        </g>
                                        <defs>
                                          <clipPath id="clip0_35_22">
                                            <rect
                                              fill="white"
                                              height="57"
                                              width="69"
                                            ></rect>
                                          </clipPath>
                                        </defs>
                                      </svg>
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="border-t border-gray-300 mt-3 pt-5"></div>

                          <p
                            id={`error-file-${conf.id}`}
                            className="text-red-600 flex justify-center"
                          ></p>
                          {errorMessages[conf.id] && (
                            <div className="text-center text-red-700 mt-4">
                              {errorMessages[conf.id]}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    id="current5"
                    className={currentStep === 5 ? "visible" : "hidden"}
                  >
                    <div className="border-t border-gray-300 mt-4 "></div>

                    <div className="items-start justify-center ml-16 mt-4 mb-4 my-2 text-sm sm:text-base md:text-2xl flex text-slate-600 font-montserrat ">
                      Datos de requisitos
                    </div>
                    <div className="border-t border-gray-300 -mt-4 pt-2"></div>
                    <div className="overflow-x-auto md:overflow-x-visible">
                      {requirements.map((requirement) => (
                        <div
                          key={requirement.id}
                          className="min-w-[900px] md:min-w-0"
                        >
                          <div className="items-start justify-start ml-16 mt-4 mb-4 my-2 md:text-2xl sm:text-xl text-sm flex text-blue-900 font-montserrat">
                            {requirement.name}
                          </div>
                          <div className="flex space-x-2 ml-2">
                            <div className="flex flex-col ml-5">
                              <label
                                htmlFor={`date_request_${requirement.id}`}
                                className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                              >
                                Fecha Expedición
                              </label>
                              <input
                                type="date"
                                id={`date_request_${requirement.id}`}
                                value={requirement.date_request || ""}
                                onKeyDown={(e) => e.preventDefault()}
                                onChange={(e) => {
                                  const today = new Date()
                                    .toISOString()
                                    .split("T")[0];
                                  const minDate = new Date("1930-01-01")
                                    .toISOString()
                                    .split("T")[0];

                                  if (!e.target.value.trim()) {
                                    setTodayError((prev) => ({
                                      ...prev,
                                      [requirement.id]:
                                        "Debe seleccionar una fecha.",
                                    }));
                                  } else if (e.target.value < minDate) {
                                    setTodayError((prev) => ({
                                      ...prev,
                                      [requirement.id]:
                                        "La fecha de expedición no puede ser menor al año 1930.",
                                    }));
                                    e.target.value = "";
                                  } else if (e.target.value > today) {
                                    setTodayError((prev) => ({
                                      ...prev,
                                      [requirement.id]:
                                        "La fecha de expiración no puede ser mayor al día de hoy.",
                                    }));
                                    e.target.value = "";
                                  } else {
                                    setTodayError((prev) => ({
                                      ...prev,
                                      [requirement.id]: "",
                                    }));
                                    handleDateChange(
                                      requirement.id,
                                      "date_request",
                                      e.target.value
                                    );
                                  }
                                }}
                                disabled={requirement.check || !showEdit}
                                className={`text-xl px-6 font-medium text-blue-900 input_choice_propagandas rounded-full mt-2 form-control ${
                                  requirement.check
                                    ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                    : "text-blue-900"
                                }`}
                              />
                            </div>
                            <div className="flex flex-col ml-5">
                              <label
                                htmlFor={`date_due_${requirement.id}`}
                                className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                              >
                                Fecha Expiración
                              </label>
                              <input
                                type="date"
                                id={`date_due_${requirement.id}`}
                                value={requirement.date_due || ""}
                                onKeyDown={(e) => e.preventDefault()}
                                onChange={(e) => {
                                  const today = new Date()
                                    .toISOString()
                                    .split("T")[0];
                                  const value = e.target.value;

                                  if (value < today) {
                                    setTodayError((prev) => ({
                                      ...prev,
                                      [requirement.id]:
                                        "La fecha de expiración no puede ser menor al día de hoy.",
                                    }));
                                  } else {
                                    setTodayError((prev) => ({
                                      ...prev,
                                      [requirement.id]: "",
                                    }));
                                    handleDateChange(
                                      requirement.id,
                                      "date_due",
                                      value
                                    );
                                  }
                                }}
                                className={`text-xl px-6 font-medium text-blue-900 input_choice_propagandas rounded-full mt-2 form-control ${
                                  requirement.check
                                    ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                    : "text-blue-900"
                                }`}
                                disabled={requirement.check || !showEdit}
                              />
                            </div>
                            <div className="flex flex-col ml-5">
                              <label
                                htmlFor={`file_${requirement.id}`}
                                className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                              >
                                Imagen
                              </label>
                              <div className="flex items-center justify-center mt-2 w-full">
                                <label
                                  htmlFor={`dropzone-file_${requirement.id}`}
                                  className="flex flex-col items-center rounded-full justify-center w-60 h-12 border-dashed cursor-pointer"
                                >
                                  <input
                                    id={`dropzone-file_${requirement.id}`}
                                    type="file"
                                    className="hidden"
                                    accept="image/*,.pdf"
                                    onChange={(e) =>
                                      handleFileChangeReq(requirement.id, e)
                                    }
                                    disabled={requirement.check || !showEdit}
                                  />
                                  <div className="flex items-center justify-center w-full">
                                    <div
                                      className={`flex items-center justify-center text-center px-4 py-2 ${
                                        requirement.check || !isEditing
                                          ? "bg-red-300 bg-opacity-30 rounded-lg"
                                          : "bg-red-500 rounded-lg shadow-md"
                                      }`}
                                    >
                                      <span className="text-sm text-white text-truncate">
                                        {requirement.file
                                          ? requirement.file_name
                                          : "Subir Archivo"}
                                      </span>
                                    </div>
                                  </div>
                                </label>
                              </div>
                            </div>
                            <div className="flex space-x-2 ml-2">
                              <div className="flex flex-col ml-5">
                                <label
                                  className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                                  htmlFor={`have_${requirement.id}`}
                                >
                                  Lo Tengo
                                </label>
                                <label className="inline-flex items-center mt-4 cursor-pointer switch">
                                  <input
                                    id={`have_${requirement.id}`}
                                    type="checkbox"
                                    checked={requirement.check || false}
                                    onChange={(e) =>
                                      handleCheckboxChange(requirement.id, e)
                                    }
                                    disabled={
                                      !showEdit || statePic === "approved"
                                    }
                                    className="sr-only peer"
                                    name="have_"
                                  />
                                  <span className="slider"></span>
                                </label>
                              </div>
                            </div>
                            <div className="flex space-x-2 ml-2">
                              <div className="flex flex-col ml-5">
                                <label
                                  className="text-blue-900 md:text-base sm:text-xl text-sm ml-5 font-montserrat"
                                  htmlFor={`have_${requirement.id}`}
                                >
                                  Estatus
                                </label>
                                <label className="inline-flex items-center mt-4 cursor-pointer switch">
                                  <div
                                    className="justify-center text-center mt-1 mx-auto text-white text-base py-0 rounded-full"
                                    style={{
                                      backgroundColor: `${
                                        statePic === "Aprovado"
                                          ? "#3cb521"
                                          : "#999999"
                                      }`,
                                    }}
                                  >
                                    {requirement.state}
                                  </div>
                                </label>
                              </div>
                            </div>
                          </div>
                          <div className="border-t border-gray-300 mt-3 pt-5"></div>

                          <p
                            id={`error-file-${requirement.id}`}
                            className="text-red-600 flex justify-center"
                          ></p>
                          {todayError[requirement.id] && (
                            <span className="text-red-700 mt-2 flex justify-center">
                              {todayError[requirement.id]}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {currentStep === 5 && (
                  <Modal
                    isVisible={showModal}
                    onClose={() => setShowModal(false)}
                  />
                )}
                {currentStep === 1 && (
                  <div className="flex justify-end my-2 mb-6 mr-4">
                    <button
                      type="button"
                      className="mt-2 mb-4 justify-end py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                      onClick={() => {
                        if (!typeTaxpayer) {
                          setTypeTaxpayerError("Debe selecionar un Asociado.");
                          return; // Evita que el usuario avance si hay errores
                        }
                        setTypeTaxpayerError("");

                        if (!licencia) {
                          if (typeTaxpayer != "by_taxpayer") {
                            setLicenciaError("Debe seleccione una opción.");
                            return; // Evita que el usuario avance si hay errores
                          }
                        }
                        setLicenciaError("");

                        handleNext();
                      }}
                    >
                      <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                        <b>SIGUIENTE</b>
                      </p>
                    </button>
                  </div>
                )}

                {currentStep === 2 && (
                  <div
                    className="flex
                    justify-between mb-10 -mt-8 "
                  >
                    <div className="flex justify-end ml-4">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ATRAS</b>
                        </p>
                      </button>
                    </div>
                    <div className="flex  justify-center">
                      <div className="flex justify-end mr-4">
                        <button
                          type="button"
                          className="mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            if (!parish) {
                              setParishError("Debe selecionar una Parroquia.");
                              return; // Evita que el usuario avance si hay errores
                            }
                            setParishError("");

                            if (!sector) {
                              setSectorError("Debe selecionar una Sector.");
                              return; // Evita que el usuario avance si hay errores
                            }
                            setSectorError("");

                            if (typeof street !== "string" || !street.trim()) {
                              setStreetError(
                                "Debe llenar el campo de la Calle o avenida."
                              );
                              return;
                            }
                            setStreetError("");

                            if (
                              typeof building !== "string" ||
                              !building.trim()
                            ) {
                              setBuildingError(
                                "Debe llenar el campo del Edif/Local/Casa."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setBuildingError("");

                            if (
                              typeof homeNumber !== "string" ||
                              !homeNumber.trim()
                            ) {
                              setHomeNumberError(
                                "Debe llenar el campo del Número de Edif/Local/Casa."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setHomeNumberError("");

                            handleNext();
                          }}
                        >
                          <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                            <b>SIGUIENTE</b>
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="flex  justify-between mb-10 -mt-8">
                    <div className="flex justify-end  ml-4">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ATRAS</b>
                        </p>
                      </button>
                    </div>
                    <div className="flex  justify-center">
                      <div className="flex justify-end mr-4">
                        <button
                          type="button"
                          className="mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            handleNext();
                          }}
                        >
                          <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                            <b>SIGUIENTE</b>
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {currentStep === 4 && (
                  <div className="flex  justify-between mb-10 -mt-8">
                    <div className="flex justify-end ml-4">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ATRAS</b>
                        </p>
                      </button>
                    </div>
                    <div className="flex  justify-center">
                      <div className="flex justify-end mr-4">
                        <button
                          type="button"
                          className="mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            if (!modality) {
                              setModalityError(
                                "Modalidad publicidad y propaganda."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setModalityError("");

                            // if (!typePyp) {
                            //   setTypePypError(
                            //     "Tipo de publicidad y Propaganda."
                            //   );
                            //   return; // Evita que el usuario avance si hay errores
                            // }
                            // setTypePypError("");
                            // Reinicia todos los errores
                            // Inicializa los errores
                            if (confPyp.length === 0) {
                              setButnError(
                                "Debes añadir al menos un registro."
                              );
                              return;
                            }
                            handleValidation();
                          }}
                        >
                          <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                            <b>SIGUIENTE</b>
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {currentStep === 5 && (
                  <div className="flex  justify-between mb-10 -mt-8">
                    <div className="flex justify-end ml-4">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ATRAS</b>
                        </p>
                      </button>
                    </div>
                    <div className="flex  justify-center">
                      <div className="flex justify-end mr-4">
                        {showEdit && (
                          <button
                            type="button"
                            className="mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                            onClick={() => {
                              if (!validateRequirements()) {
                                // Detener el proceso si la validación falla
                                setErrorExpedients(
                                  "Se deben llenar todos los datos de los requisitos que posea."
                                );
                                return;
                              }
                              // Continuar con el proceso si la validación fue exitosa
                              setErrorExpedients("");
                              setShowModal(true);
                            }}
                          >
                            <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                              <b>FINALIZAR</b>
                            </p>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>

      <FooterEn />
    </>
  );
}
