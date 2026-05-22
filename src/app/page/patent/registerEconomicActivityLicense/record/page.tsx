"use client";
import React, {
  useState,
  useEffect,
  ChangeEvent,
  FormEvent,
  MouseEvent,
  useContext,
  useCallback,
  useRef,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeftLong,
  faEllipsis,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import LoadingOverlay from "@/app/components/Loader";
import FooterEn from "@/app/components/Footer/FooterEn";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import ModalCreateActivity from "@/app/components/Modal/ModalCreateEconomicActivity";
import jwt from "jsonwebtoken";

import axios from "axios";
import Image from "next/image";
import { CircularProgressbar } from "react-circular-progressbar";
import MyMap from "@/app/components/Maps/Maps";
import Modal from "@/app/components/Modal/Modal";
import { renderInput, renderSelect } from "@/app/components/RenderField";

import Carga from "@/app/components/Carga";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { GlobalContext } from "@/app/context/GlobalContext";
import ValidatePatent from "@/app/components/ValidatePatent";
import ModalRecordEconomicActivity from "@/app/components/Modal/ModalCancelLicenseEconomicActivity";
import ModalSuspendLicenseEconomicActivity from "@/app/components/Modal/ModalSuspendLicenseEconomicActivity";
import ModalPrintPatents from "@/app/components/Modal/ModalPrintPatent";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import { validateSizeFiles } from "@/utils/file_utils";

type Parish = {
  id: number;
  name: string;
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
}

interface UserSession {
  user: {
    email?: string;
    fullname?: string;
    user_id?: number;
    taxpayer_id?: string;
    session_id?: string;
    csrf_token?: string;
    check?: string;
    profile?: string;
    taxpayer_session?: string;
    params?: { [key: string]: any };
  };
}

interface FileWithBinary {
  name: string;
  binary: Uint8Array;
  type: string;
}

interface FilesByRequirement {
  [key: string]: (File | FileWithBinary)[];
}
interface TableData {
  firstRow: string;
  secondRow: string;
  thirdRow: string;
  fourthRow: string;
  new: boolean;
}

interface Requirement {
  expedient_id: number; // Identificador único del requisito
  expedient_patent_id: number; // Identificador del expediente padre
  name: string; // Nombre del requisito
  number?: string; // Número (opcional)
  date_expedition?: string; // Fecha de expedición (opcional)
  date_expiration?: string; // Fecha de expiración (opcional)
  have?: boolean; // Booleano para indicar si tiene el requisito
  file?: File | null; // Archivo adjunto (opcional)
  fileValid?: File | null;
  id: number;
  mandatory_document: boolean;
}

interface Activity {
  activity: string;
  division: string;
  group: string;
  _class: string;
  branch: string;
  activityName: string;
  divisionName: string;
  groupName: string;
  _className: string;
  branchName: string;
  activityCode: string;
  divisionCode: string;
  groupCode: string;
  classCode: string;
  branchCode: string;
}

interface Images {
  id: number;
  file: File;
}

const states = {
  draft: "Borrador",
  request: "Solicitado",
  in_evaluation: "En Evaluación",
  approved: "Aprobado",
  in_arrears: "En Mora",
  suspended_mayor: "Suspendido por Alcaldia",
  suspended_taxpayer: "Suspendido por el Contribuyente",
  canceled: "Cancelado",
  final_closure: "Cierre Final",
  denied: "Denegado",
  exonerated: "Exonerado",
  disabled: "Deshabilitado",
  aproved_in_grace: "Aprobado en período de gracia",
};

const conditions = {
  current: "Vigente",
  expired: "Vencida",
};

// const colorStates = {
//   draft: "#999999",
//   request: "Solicitado",
//   in_evaluation: "En Evaluación",
//   approved: "#3cb521",
//   in_arrears: "En Mora",
//   suspended_mayor: "Suspendido por Alcaldia",
//   suspended_taxpayer: "Suspendido por el Contribuyente",
//   canceled: "#999999",
//   final_closure: "Cierre Final",
//   denied: "Denegado",
//   exonerated: "Exonerado",
//   disabled: "Deshabilitado",
//   aproved_in_grace: "Aprobado en período de gracia",
// };

let ids_to_send_list: string[] = [];

const convertArrayBufferToBase64 = (arrayBuffer: ArrayBuffer | null) => {
  if (arrayBuffer === null) return null;

  const base64String = Buffer.from(arrayBuffer).toString("base64");

  return base64String;
};

const RecordActivityEconomicLicense = () => {
  useDocumentTitle("Licencia de Actividades Económicas");

  const [v2, setV2] = useState(false);
  const router = useRouter();
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [isEditing, setIsEditing] = useState(false);

  const totalSteps = v2 ? 6 : 5;
  const steps: any = v2 ? 6 : 5;
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [showEdit, setShowEdit] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [name, setName] = useState("");
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [townhallData, setTownhall] = useState<ITaxpayer | null>(null);
  const [showModalCancel, setShowModalCancel] = useState(false);
  const [showModalSuspend, setShowModalSuspend] = useState(false);
  const [showModalPrintPatent, setShowModalPrintPatent] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [checkData, setCheckData] = useState(false);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [activityIds, setActivityIds] = useState<any[]>([]);
  const [number_activities, setNumberActivities] = useState(0);
  const [objectLicenceNumberError, setObjectLicenceNumberError] = useState("");
  const [objectParishError, setObjectParishError] = useState("");
  const [objectSectorError, setObjectSectorError] = useState("");
  const [objectStreetError, setObjectStreetError] = useState("");
  const [objectBuildingError, setObjectBuildingError] = useState("");
  const [objectBuildingNumberError, setObjectBuildingNumberError] =
    useState("");
  const [objectLandAreaError, setobjectLandAreaError] = useState("");
  const [objectCadastralNumberError, setObjectCadastralNumberError] =
    useState("");
  const [objectConstructionAreaError, setObjectConstructionAreaError] =
    useState("");
  const [objectLicenceTypeError, setObjectLicenceTypeError] = useState("");
  const [objectImageError, setObjectImageError] = useState("");
  const [objectLastPaymentDateError, setObjectLastPaymentDateError] =
    useState("");
  const [errorExpedients, setErrorExpedients] = useState("");
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [licenceNumber, setLicenceNumber] = useState("");
  const [lastPaymentDate, setLastPaymentDate] = useState("");
  const [tableData, setTableData] = useState<TableData[]>([]);
  const [sector, setSector] = useState("");
  const [street, setStreet] = useState("");
  const [building, setBuilding] = useState("");
  const [buildingNumber, setBuildingNumber] = useState("");
  const [cadastralNumber, setCadastralNumber] = useState("");
  const [landArea, setLandArea] = useState("");
  const [constructionArea, setConstructionArea] = useState("");
  const [filename, setFilename] = useState("");
  const [statePic, setStatePic] = useState<string>("");
  const [conditionPic, setConditionPic] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [parish, setParish] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [licenceTypes, setLicenceTypes] = useState<Parish[]>([]);
  const [licenceType, setLicenceType] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [showModalCreateActivities, setModalCreateActivities] = useState(false);
  const [activities, setActivities] = useState<Activity[]>([]);
  const { state, dispatch } = useContext(GlobalContext);
  const [lat, setLat] = useState(0);
  const [lon, setLon] = useState(0);
  const [images, setImages] = useState<Images[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [errorImg, setErrorImg] = useState<string | null>(null);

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

  const handleLicenceNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLicenceNumber(event.target.value);
    if (event.target.value.trim()) {
      setObjectLicenceNumberError("");
    }
  };
  const handleLastPaymentDateChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setLastPaymentDate(event.target.value);
    if (event.target.value.trim()) {
      setObjectLastPaymentDateError("");
    }
  };

  const handleSectorChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSector(event.target.value);
    if (event.target.value.trim()) {
      setObjectSectorError("");
    }
  };
  const handleStreetChange = (event: ChangeEvent<HTMLInputElement>) => {
    setStreet(event.target.value);
    if (event.target.value.trim()) {
      setObjectStreetError("");
    }
  };
  const handleBuildingChange = (event: ChangeEvent<HTMLInputElement>) => {
    setBuilding(event.target.value);
    if (event.target.value.trim()) {
      setObjectBuildingError("");
    }
  };
  const handleBuildingNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    setBuildingNumber(event.target.value);
    if (event.target.value.trim()) {
      setObjectBuildingNumberError("");
    }
  };
  const handleCadastralNumberChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setCadastralNumber(event.target.value);
  };

  const handleLandAreaChange = (event: ChangeEvent<HTMLInputElement>) => {
    setLandArea(event.target.value);
  };

  const handleConstructionAreaChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setConstructionArea(event.target.value);
  };

  const handleParishes = (event: ChangeEvent<HTMLSelectElement>) => {
    setParish(event.target.value);
    if (event.target.value.trim()) {
      setObjectParishError("");
    }
  };

  const handleLicenceTypes = (event: ChangeEvent<HTMLSelectElement>) => {
    setLicenceType(event.target.value);
    if (event.target.value.trim()) {
      setObjectLicenceTypeError("");
    }
  };

  function getModalActivities() {
    setModalCreateActivities(true);
  }

  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/patent/registerEconomicActivityLicense");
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

  const handleAddActivity = (
    activity: string,
    division: string,
    group: string,
    _class: string,
    branch: string,
    activityName: string,
    divisionName: string,
    groupName: string,
    _className: string,
    branchName: string,
    activityCode: string,
    divisionCode: string,
    groupCode: string,
    classCode: string,
    branchCode: string
  ) => {
    setActivities([
      {
        activity,
        division,
        group,
        _class,
        branch,
        activityName,
        divisionName,
        groupName,
        _className,
        branchName,
        activityCode,
        divisionCode,
        groupCode,
        classCode,
        branchCode,
      },
    ]);
    // Update the table data here
    let name_list = [
      activityName,
      divisionName,
      groupName,
      _className,
      branchName,
    ].filter((item) => item !== null);
    let code_list = [
      activityCode,
      divisionCode,
      groupCode,
      classCode,
      branchCode,
    ].filter((item) => item !== null);
    let id_list = [activity, division, group, _class, branch].filter(
      (item) => item !== ""
    );
    let last_id_in_list = id_list[id_list.length - 1];
    setActivityIds((prev) => [...prev, { id: last_id_in_list, new: true }]);
    setTimeout(() => {
      const trashIcon = document.getElementById(
        `fifth_row_table_${number_activities}`
      );
      trashIcon?.classList.remove("hidden");
    }, 0);

    const newTableData: TableData = {
      firstRow: tableData.length === 0 ? "1" : `${tableData.length + 1}`, // Updated condition
      secondRow: `${code_list.join("/")}`,
      thirdRow: `${name_list.join("/")}`,
      fourthRow: "",
      new: true,
    };

    setTableData((prevTableData) => [...prevTableData, newTableData]);
  };

  const handleLocationChange = (newLat: number, newLon: number) => {
    setLat(newLat);

    setLon(newLon);
  };

  const validateRequirements = () => {
    for (let requirement of requirements) {
      // 1. Si es obligatorio, DEBE tener "Lo tengo" marcado
      // if (requirement.mandatory_document && !requirement.have) {
      //   return false; // No puede avanzar si es obligatorio y no lo tiene
      // }

      // // 2. Si dice "Lo tengo", entonces debe tener el archivo (y otros campos si aplica)
      // if (requirement.have) {
      //   // Validar que haya subido el archivo
      //   if (!requirement.file) {
      //     return false; //  Necesita el archivo aunque diga "Lo tengo"
      //   }

      //   // Opcional: validar otros campos solo si "Lo tengo" está marcado
      //   // Quita esto si esos campos son solo cuando NO lo tiene
      //   /*
      // if (!requirement.number || !requirement.date_expedition || !requirement.date_expiration) {
      //   return false;
      // }
      // */
      // }

      // 3. Si NO lo tiene, validar los otros campos (solo si NO es obligatorio)
      if (!requirement.have && !requirement.mandatory_document) {
        if (
          !requirement.number ||
          !requirement.date_expedition ||
          !requirement.date_expiration ||
          !requirement.file
        ) {
          return false;
        }
      } else if ((requirement.have && requirement.mandatory_document) || (!requirement.have && requirement.mandatory_document)) {
        if (
          !requirement.number ||
          !requirement.date_expedition ||
          !requirement.date_expiration ||
          !requirement.file
        ) {
          return false;
        }
      }
    }

    return true; // ✅ Todo válido
  };

  const handleNext = () => {
    const forms = [
      document.getElementById("current1"),
      document.getElementById("current2"),
      document.getElementById("current3"),
      document.getElementById("current4"),
      document.getElementById("current5"),
      document.getElementById("current6"),
    ];

    // Filtra los formularios si showCurrent3 es falso
    const filteredForms = v2 ? forms : forms.filter((_, index) => index !== 2);

    // Oculta todos los formularios
    filteredForms.forEach((form, index) => {
      if (form) {
        form.style.display = index === currentStep ? "block" : "none";
      }
    });

    setCurrentStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    const forms = [
      document.getElementById("current1"),
      document.getElementById("current2"),
      document.getElementById("current3"),
      document.getElementById("current4"),
      document.getElementById("current5"),
      document.getElementById("current6"),
    ];

    // Filtra los formularios si showCurrent3 es falso
    const filteredForms = v2 ? forms : forms.filter((_, index) => index !== 2);

    if (currentStep > 1) {
      filteredForms.forEach((form, index) => {
        if (form) {
          form.style.display = index === currentStep - 2 ? "block" : "none";
        }
      });

      setCurrentStep((prevStep) => prevStep - 1);
    }
  };

  // useEffect(() => {
  //   console.log("Licence type updated:", licenceType);
  // }, [licenceType]);

  useEffect(() => {
    if (!checkData) {
      if (session) {
        if (session.user.taxpayer_id === "false") {
          router.push("/page/profile/create");
        } else if (session.user.profile === "true") {
          return;
        } else {
          setV2(session?.user?.params?.tax_customer_2);
          const fetchTaxpayer = async () => {
            const data = {
              taxpayer_id: session.user.taxpayer_id,
              taxpayer_session: session.user.taxpayer_session,
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(`${url}/website/profile`, { token });
            if (result) {
              setTaxpayerSession(result.taxpayer_session);
              setName(result.taxpayer_session.name);
            }
          };
          const fetchRecord = async () => {
            const storedRecord = getFromLocalStorage(`patentRecord`);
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
                // console.log(storedRecord);
                const data = {
                  patent_id: storedRecord,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/write/patent/economic/activity`,
                  { token }
                );
                if (result) {
                  saveRecordValues(result);
                }
              } else if (storedRecord !== record_id) {
                const data = {
                  patent_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/write/patent/economic/activity`,
                  { token }
                );
                if (result) {
                  saveRecordValues(result);
                  saveToLocalStorage(`patentRecord`, record_id);
                }
              } else {
                const data = {
                  patent_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/write/patent/economic/activity`,
                  { token }
                );
                if (result) {
                  saveRecordValues(result);
                  saveToLocalStorage(`patentRecord`, record_id);
                }
              }
            } else {
              const data = {
                patent_id: getId(),
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/write/patent/economic/activity`,
                { token }
              );
              if (result) {
                saveRecordValues(result);
                saveToLocalStorage(`patentRecord`, getId());
              }
            }
          };
          fetchTaxpayer();
          fetchRecord();
        }
      }
    }
  }, [checkData, session, router, url, secretKey, getId, state.value]);

  function toggleDropdown() {
    const dropdown: any = document.getElementById("dropdown");
    dropdown.classList.toggle("hidden");
    dropdown.classList.toggle("slide-down");
  }

  const saveRecordValues = (result: any) => {
    setCheckData(true);
    if (activityIds.length === 0) {
      setActivityIds(result.activity_ids);
    }
    setCode(result.code);
    setConditionPic(result.condition);
    setStatePic(result.state);
    setLicenceType(result.type_patent);
    setLicenceNumber(result.patent_number);
    setLastPaymentDate(result.last_payment);
    setActivities(result.economic_activities);
    setParish(result.parish_id);
    setSector(result.sector);
    setStreet(result.street);
    setBuilding(result.building);
    setBuildingNumber(result.house);
    setCadastralNumber(result.cadastral_certificate);
    setLandArea(result.land_area);
    setConstructionArea(result.construction_area);
    setLat(result.lat);
    setLon(result.lng);

    // Guardar imagen y archivo si están presentes
    if (result.receipt_payment) {
      setFilename(result.filename);
      setImageBase64(result.receipt_payment);
    }

    // Actualizar la tabla
    const newTableData: TableData[] = result.economic_activities.map(
      (activityId: any, index: number) => ({
        firstRow: `${index + 1 + tableData.length}`,
        secondRow: `${activityId[1]}`,
        thirdRow: `${activityId[0]}`,
        fourthRow: `${activityId[2]}`,
        new: false,
      })
    );

    setTableData(newTableData);

    for (let index = 0; index < result.images.length; index++) {
      const dataImage = result.images[index];
      setImages((prev) => [
        ...prev,
        {
          id: dataImage.id,
          file: base64ToFile(
            dataImage.binary,
            dataImage.filename,
            dataImage.mimetype
          ),
        },
      ]);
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

  useEffect(() => {
    const fetchUses = async () => {
      const result = await fetchData(`${url}/website/patent/tc_use`, {});
      if (result) {
        setLicenceTypes(result.use);
      }
    };
    fetchUses();
  }, [url]);

  useEffect(() => {
    const fetchTownhall = async () => {
      const result = await fetchData(`${url}/website/get/townhall`, {});
      if (result) {
        setTownhall(result.data);
      }
    };
    fetchTownhall();
  }, [url]);

  useEffect(() => {
    const fetchParishes = async () => {
      const result = await fetchData(`${url}/website/get/parish_2`, {});
      if (result) {
        setParishes(result.parishes);
      }
    };
    fetchParishes();
  }, [url]);

  const send_ids = async () => {
    if (v2) {
      const data = {
        pic_id: getFromLocalStorage(`patentRecord`),
        ids: ids_to_send_list,
      };
      const token = jwt.sign(data, `${secretKey}`);
      const result: any = await fetchData(`${url}/search/patent/requirements`, {
        token,
      });
      if (result) {
        // console.log(result.expedients);
        for (let index = 0; index < result.expedients.length; index++) {
          const requeriment = result.expedients[index];
          const file = requeriment.file;
          if (requeriment.file) {
            requeriment.file = base64ToFile(
              file,
              requeriment.filename,
              requeriment.filetype
            );
          }
        }

        setRequirements(result.expedients);
      }
    }
    handleNext();
  };

  const handleDeleteRow = (rowIndex: number) => {
    ids_to_send_list.splice(rowIndex, 1);
    setTableData((prevTableData) => {
      const filteredData = prevTableData.filter(
        (data, index) => index !== rowIndex
      );
      return filteredData.map((data, index) => {
        if (index < rowIndex) {
          return data; // Keep the row number unchanged
        } else {
          return {
            ...data,
            firstRow: `${index + 1}`, // Update the firstRow property
          };
        }
      });
    });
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

  const AddReasonCancel = async (reasonCancel: string) => {
    setIsLoading(true);
    const storedRecord = getFromLocalStorage(`patentRecord`);
    const data = {
      patent_id: storedRecord,
      reason_cancel: reasonCancel,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result = await fetchData(
      `${url}/website/patent/industry/commerce/cancel`,
      { token }
    );
    if (result) {
      saveToLocalStorage(`patentRecord`, storedRecord);
      window.location.reload();
    }
  };

  const collectData = async () => {
    const expedientData = await Promise.all(
      requirements.map(async (requirement) => {
        const expedientId = requirement["expedient_id"];
        const expedientPatentId = requirement["expedient_patent_id"]; // Recolectar el parent ID

        const hasPaymentReceiptElement = document.getElementById(
          `data-have-${expedientId}`
        ) as HTMLInputElement;
        const documentNumberElement = document.getElementById(
          `data-name-${expedientId}`
        ) as HTMLInputElement;
        const dateRequestElement = document.getElementById(
          `data-date-expedition-${expedientId}`
        ) as HTMLInputElement;
        const dateDueElement = document.getElementById(
          `data-date-expiration-${expedientId}`
        ) as HTMLInputElement;
        const fileElement = document.getElementById(
          `file-input-${expedientId}`
        ) as HTMLInputElement;

        const hasPaymentReceipt = hasPaymentReceiptElement.checked;
        const documentNumber = documentNumberElement
          ? documentNumberElement.value
          : "";
        const dateRequest = dateRequestElement ? dateRequestElement.value : "";
        const dateDue = dateDueElement ? dateDueElement.value : "";

        let filename = "";
        let filetype = "";
        let binary = "";

        if (fileElement && fileElement.files && fileElement.files.length > 0) {
          const file = fileElement.files[0];
          if (file) {
            filename = file.name;
            filetype = file.type;
            binary = await convertFileToBase64(file); // Espera hasta que se convierta el archivo a base64
          }
        }

        if (!hasPaymentReceipt) {
          return {
            expedient_id: expedientId,
            has_payment_receipt: 0,
            expedient_patent_id: expedientPatentId,
            document_number: documentNumber,
            date_request: dateRequest,
            date_due: dateDue,
            filename: filename,
            filetype: filetype,
            binary: binary, // base64
          };
        } else {
          return {
            expedient_id: expedientId,
            has_payment_receipt: 1,
            expedient_patent_id: expedientPatentId,
          };
        }
      })
    );

    return JSON.stringify(expedientData);
  };

  // Función para manejar cambios en los inputs
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    expedient_id: number
  ) => {
    const { name, value, type, checked } = e.target;

    setRequirements((prev) =>
      prev.map((req) =>
        req.expedient_id === expedient_id
          ? {
              ...req,
              [name]: type === "checkbox" ? checked : value,
              // Si el checkbox es desmarcado, vaciar los campos
              ...(type === "checkbox" && checked
                ? {
                    number: "",
                    date_expedition: "",
                    date_expiration: "",
                    file: null,
                  }
                : {}),
            }
          : req
      )
    );
    // console.log(requirements);
  };

  // useEffect(() => {
  //   console.log(requirements); // Verificar el estado actualizado
  // }, [requirements]);

  const handleFileReqChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    expedient_id: number
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files?.[0]; // Asegurarse de que hay un archivo

      const validFileTypes = ["image/jpeg", "image/png", "application/pdf"];
      let errorFile = document.getElementById(
        `error-file-${expedient_id}`
      ) as HTMLInputElement;

      if (!validFileTypes.includes(file.type)) {
        errorFile.innerText = "Debe subir una imagen jpeg o archivo PDF";
        setIsLoading(false);
        setRequirements((prevState) =>
          prevState.map((conf) =>
            conf.id === expedient_id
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
      } else if (["image/png", "image/jpeg"].includes(file.type)) {
        if (file.size > 3000000) {
          errorFile.innerText = "Las imagenes no pueden pesar mas de 3 MB";
          setIsLoading(false);
          setRequirements((prevState) =>
            prevState.map((conf) =>
              conf.id === expedient_id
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
        if (file.size > 8000000) {
          errorFile.innerText = "Los archivos PDF no pueden pesar mas de 8 MB";
          setIsLoading(false);
          setRequirements((prevState) =>
            prevState.map((conf) =>
              conf.id === expedient_id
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

      if (!file) {
        console.error("No file selected");
        return;
      }

      // Actualizar el estado correctamente
      setRequirements((prev) =>
        prev.map((req) =>
          req.expedient_id === expedient_id
            ? {
                ...req,
                file: file,
                // Guardar el archivo en el estado
              }
            : req
        )
      );
      // Mensaje de log para comprobar si el archivo fue asignado
      // console.log("Archivo asignado:", file);
    }
  };

  const WriteSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true); // Mover setIsLoading al inicio

    const send_data = async () => {
      let stablishmentIds: any = [];
      let idsToSendReady: any = [];
      let idsToSendLost: any = [];
      // let expedientList: any = []
      try {
        // Subida de imágenes
        for (let index = 0; index < images.length; index++) {
          const data = images[index];
          if (data.id === 0) {
            const formData = new FormData();
            formData.append("file", data.file);

            const response = await axios.post(
              `${url}/website/patent/create/photo/establishment`,
              formData,
              {
                headers: {
                  "Content-Type": "multipart/form-data",
                },
              }
            );

            if (response.data) {
              stablishmentIds = [...stablishmentIds, response.data.id];
            }
          } else {
            stablishmentIds = [...stablishmentIds, data.id];
          }
        }

        for (let index = 0; index < activityIds.length; index++) {
          const data = activityIds[index];
          if (data.new === true) {
            idsToSendReady.push([
              0,
              "0",
              { activity_economic_id: parseInt(data.id) },
            ]);
          } else {
            idsToSendLost.push(parseInt(data.id));
          }
        }

        const stablishmentIdsFormatted = [6, 0, stablishmentIds];

        let expedientLost = "";
        if (v2) {
          expedientLost = await collectData();
        }

        const storedRecord = getFromLocalStorage(`patentRecord`);
        if (taxpayerSession) {
          const data = {
            id: storedRecord,
            taxpayer_id: taxpayerSession.id,
            username: session.user.fullname,
            type_patent: licenceType,
            patent_number: licenceNumber,
            last_payment: lastPaymentDate.toString(),
            filename: filename,
            parish_id: parish,
            sector: sector,
            street: street,
            building: building,
            house: buildingNumber,
            lat: lat,
            lng: lon,
            cadastral_certificate: cadastralNumber,
            land_area: landArea,
            construction_area: constructionArea,
            photo_establishment: stablishmentIdsFormatted,
            activity_economic_line_ids: idsToSendReady,
            activityEconomicLine_ids: idsToSendLost,
            expedient_ids: expedientLost,
            receipt_payment: imageBase64,
            tax_customer_2: v2,
          };

          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(
            `${url}/website/patent/industry/commerce/write/record`,
            { token }
          );
          // console.log(result);

          if (result.status === true) {
            // Redirige solo si todo el proceso fue exitoso
            setShowModal(false);
            // setCheckCreate(true)
            // redirectCreate()
            router.push("/page/patent/registerEconomicActivityLicense");
            router.refresh();
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        setIsLoading(false);
      } finally {
        // Desactiva el estado de carga al final del proceso, independientemente del resultado
        setIsLoading(false);
      }
    };

    await send_data();
  };

  const handleImageUploadNew = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || []);
    for (const file of selectedFiles) {
      // Validación de tipo de archivo
      if (!["image/png", "image/jpeg", "application/pdf"].includes(file.type)) {
        setError("Solo se permiten archivos de tipo PNG, JPEG o PDF");
        return; // Detén la ejecución si hay un archivo no válido
      }

      // Validación de tamaño de archivo
      if (file.size > 3000000) {
        setError("Los archivos no pueden pesar más de 3 MB");
        return; // Detén la ejecución si hay un archivo no válido
      }
    }

    // Paso 2: Si todos los archivos son válidos, filtrarlos
    const validFiles = selectedFiles.filter((file) => {
      return (
        ["image/png", "image/jpeg", "application/pdf"].includes(file.type) && file.size <= 3000000
      );
    });

    // Verifica si hay archivos válidos
    if (validFiles.length === 0) {
      setError("No se han seleccionado archivos válidos");
      return;
    }

    const totalImages = images.length + selectedFiles.length;

    if (totalImages > 4) {
      setError("Solo se deben cargar 4 imágenes");
      setImages((prevImages) => [
        ...prevImages,
        ...selectedFiles
          .slice(0, 4 - prevImages.length)
          .map((file) => ({ id: 0, file })),
      ]);
    } else {
      setError(null);
      setImages((prevImages) => [
        ...prevImages,
        ...selectedFiles.map((file) => ({ id: 0, file })),
      ]);
    }
  };

  const handleRemoveImage = (
    event: MouseEvent<HTMLButtonElement>,
    index: number
  ) => {
    event.preventDefault();
    setImages((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validación de tipo de archivo
      if (!["image/png", "image/jpeg", "application/pdf"].includes(file.type)) {
        setErrorImg("Solo se permiten archivos de tipo PNG, JPEG o PDF");
        return; // Detén la ejecución si el archivo no es válido
      }

      // Validación de tamaño de archivo
      if (file.size > 3000000) {
        setErrorImg("Los archivos no pueden pesar más de 3 MB");
        return; // Detén la ejecución si el archivo es demasiado grande
      }
      setErrorImg("");
      // Limpiar errores anteriores
      setObjectImageError("");

      // Establecer el nombre del archivo
      setFilename(file.name);

      // Convertir el archivo a Base64
      const base64 = await convertFileToBase64(file);

      // Establecer la imagen en Base64
      setImageBase64(base64);
    }
  };

  const handleButtonClick = () => {
    if (!showEdit) {
      return;
    }
    fileInputRef.current?.click();
  };

  const getChecked = (requeriment: any) => {
    if (requeriment.mandatory_document) {
      return false;
    } else {
      return requeriment.have;
    }
  }

  const getEdit = (requeriment: any, isEditing: boolean) => {
    if (!isEditing) {
      return true;
    } else if (requeriment.mandatory_document) {
      return true;
    } else {
      return false;
    }
  }

  // const handleDownloadPdf = () => {
  //   const storedRecord = getFromLocalStorage("patentRecord");
  //   const user_id = session.user.user_id;

  //   const data = {
  //     record_id: storedRecord,
  //     user: user_id,
  //   };

  //   const token = jwt.sign(data, `${secretKey}`);

  //   var downloadUrl = `${url}/website/patent/industry/commerce/reportpdf/${token}`;
  //   var link = document.createElement("a");
  //   link.href = downloadUrl;
  //   link.target = "_blank"; // Abre el enlace en una nueva pestaña
  //   document.body.appendChild(link);
  //   link.click();
  //   // Elimina el enlace del DOM después de la descarga
  //   document.body.removeChild(link);
  // };

  if (session && session.user.profile === "true") {
    return <ValidatePatent />;
  }

  if (!townhallData) {
    return <LoadingOverlay />;
  }

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <style jsx global>{`
        @keyframes slideDown {
          0% {
            max-height: 0;
            opacity: 0;
          }
          100% {
            max-height: 1000px;
            opacity: 1;
          }
        }
        @keyframes slideUp {
          0% {
            max-height: 1000px;
            opacity: 1;
          }
          100% {
            max-height: 0;
            opacity: 0;
          }
        }
        .slide-down {
          animation: slideDown 2s ease forwards;
        }
        .slide-up {
          animation: slideUp 2s ease forwards;
        }
      `}</style>

      <div className=" flex flex-col  items-center justify-center">
        <form onSubmit={WriteSubmit}>
          {isLoading && <Carga />}
          <div className="  overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-2">
                <NameTaxpayer data={taxpayerSession} />
                <div className="bg-gray-100 container shadow-lg rounded-lg p-2 m-2 w-[21rem] sm:w-[80rem] md:w-[80rem]">
                  <div className="flex items-center mx-20"></div>
                  <div className="flex items-center justify-start">
                    <div className="flex items-center">
                      <a href="/page/patent/registerEconomicActivityLicense">
                        <div className="icono-grande mr-2 sm:mr-8 md:mr-8">
                          <FontAwesomeIcon
                            icon={faArrowLeftLong}
                            fontSize={30}
                            className="text-blue-900 cursor-pointer"
                          />
                        </div>
                      </a>
                      <div className="w-14 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20  ">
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
                        Registro de Licencia de Actividades Económicas {code}
                      </h1>
                    </div>
                  </div>

                  <div
                    id="current1"
                    className={currentStep === 1 ? "visible " : "hidden"}
                  >
                    <div className="border-t border-gray-300 my-2"></div>
                    <div className="grid grid-cols-12 gap-4 items-center mx-4 md:mx-10">
                      <div className="col-span-12 md:col-span-4 flex justify-start space-x-1 mb-4 md:mb-0">
                        <div
                          className="text-white text-xs py-0 px-1.5 rounded-full shadow-lg transform hover:scale-105 transition duration-300 ease-in-out"
                          style={{
                            backgroundColor: `${
                              statePic === "approved" ? "#3cb521" : "#999999"
                            }`,
                          }}
                        >
                          {statePic in states &&
                            states[statePic as keyof typeof states]}
                        </div>
                        {v2 && (
                          <div
                            className="text-white text-xs py-0 px-1.5 rounded-full shadow-lg transform hover:scale-105 transition duration-300 ease-in-out"
                            style={{
                              backgroundColor: `${
                                conditionPic === "current"
                                  ? "#3cb521"
                                  : "#e40e0e"
                              }`,
                            }}
                          >
                            {conditionPic in conditions &&
                              conditions[
                                conditionPic as keyof typeof conditions
                              ]}
                          </div>
                        )}
                      </div>

                      <div className="col-span-12 md:col-span-4   hidden md:block sm:block justify-center mb-4 md:mb-0 text-xs sm:text-xl md:text-2xl text-slate-600 font-montserrat">
                        Datos Generales
                      </div>

                      <div className="col-span-12 -mt-16 sm:-mt-44 md:-mt-0 md:col-span-4 flex justify-end -space-x-1 ">
                        {statePic !== "canceled" &&
                          statePic !== "suspended_taxpayer" && (
                            <>
                              <button
                                hidden={showEdit}
                                type="button"
                                className="py-1 mr-2 px-1 border-lime-600 border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg"
                                onClick={() => {
                                  setIsEditing(true);
                                  setShowEdit(true);
                                }}
                              >
                                <p className="flex-1 justify-center text-xs sm:text-base md:text-base">
                                  <b>EDITAR</b>
                                </p>
                              </button>
                              <button
                                hidden={!showEdit}
                                type="button"
                                className="py-1 px-1 mr-2 border-red-700 border-2 hover:bg-red-550 text-red-700 hover:bg-red-700 hover:text-white font-montserrat rounded-lg"
                                onClick={() => {
                                  setIsEditing(false);
                                  setShowEdit(false);
                                  location.reload();
                                }}
                              >
                                <p className="flex-1 justify-center text-xs sm:text-base md:text-base">
                                  <b>CANCELAR</b>
                                </p>
                              </button>
                              <button
                                id="dropdownDefaultButton"
                                onClick={() => toggleDropdown()}
                                className="px-2 py-1.5 mr-10 inline-flex items-center justify-center border-blue-300 border-2 text-blue-300 font-montserrat rounded-lg hover:bg-blue-300 hover:text-white-fff"
                                type="button"
                              >
                                <p className="flex-1 justify-center text-xs sm:text-sm md:text-base ">
                                  <b>ACCIONES</b>
                                </p>
                                <svg
                                  className="w-2.5 h-2.5 ms-3"
                                  aria-hidden="true"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 10 6"
                                >
                                  <path
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="m1 1 4 4 4-4"
                                  />
                                </svg>
                              </button>
                              <div
                                id="dropdown"
                                className="hidden bg-white divide-y divide-gray-100 rounded-lg shadow w-auto absolute mt-10 z-50"
                              >
                                <ul
                                  className="py-2 text-sm text-black dark:text-black"
                                  aria-labelledby="dropdownDefaultButton"
                                >
                                  <li className="hover:bg-gray-100 dark:hover:bg-slate-500 dark:hover:text-white">
                                    <button
                                      type="button"
                                      className="block px-4 py-2"
                                      onClick={() => setShowModalCancel(true)}
                                    >
                                      Cancelar Licencia
                                    </button>
                                    {showModalCancel && (
                                      <ModalRecordEconomicActivity
                                        isVisible={showModalCancel}
                                        onClose={() =>
                                          setShowModalCancel(false)
                                        }
                                        onAddReasonCancel={AddReasonCancel}
                                      />
                                    )}
                                  </li>
                                  <li className="hover:bg-gray-100 dark:hover:bg-slate-500 dark:hover:text-white">
                                    <button
                                      onClick={() => setShowModalSuspend(true)}
                                      type="button"
                                      className="block px-4 py-2"
                                    >
                                      Suspender Licencia
                                    </button>
                                    {showModalSuspend && (
                                      <ModalSuspendLicenseEconomicActivity
                                        id={getFromLocalStorage(`patentRecord`)}
                                        route={
                                          "/website/patent/industry/commerce/suspend"
                                        }
                                        isVisible={showModalSuspend}
                                        onClose={() =>
                                          setShowModalSuspend(false)
                                        }
                                        // onAddSuspendLicense={AddSuspendLicense}
                                      />
                                    )}
                                  </li>
                                  {v2 && (
                                    <>
                                      <li className="hover:bg-gray-100 dark:hover:bg-slate-500 dark:hover:text-white">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setShowModalPrintPatent(true)
                                          }
                                          className="block px-4 py-2"
                                        >
                                          Imprimir Licencia
                                        </button>
                                      </li>
                                      {showModalPrintPatent && (
                                        <ModalPrintPatents
                                          routePrint={
                                            "/website/patent/industry/commerce/reportpdf"
                                          }
                                          routeValidate={
                                            "/website/patent/industry/commerce/validate/reportpdf"
                                          }
                                          userId={session.user.user_id || 1}
                                          id={getFromLocalStorage(
                                            `patentRecord`
                                          )}
                                          isVisible={showModalPrintPatent}
                                          onClose={() =>
                                            setShowModalPrintPatent(false)
                                          }
                                        />
                                      )}
                                    </>
                                  )}
                                </ul>
                              </div>
                            </>
                          )}
                      </div>
                      <div className="col-span-12 md:col-span-4 flex md:hidden sm:hidden justify-center mb-0 -mt-2 md:mb-0 text-xs sm:text-2xl md:text-2xl text-slate-600 font-montserrat">
                        Datos Generales
                      </div>
                    </div>

                    <div className="border-t border-gray-300 my-2"></div>

                    <div className="flex mb-5 justify-start sm:gap-32 md:gap-48 sm:mx-1 md:mx-16  items-center">
                      <div className="flex space-x-2">
                        <div className="sm:text-lg md:text-xl text-sm text-blue-900 text-center sm:ml-8 md:ml-8 ml-2">
                          RIF
                        </div>
                      </div>
                      <h1 className="font-medium sm:text-lg md:text-xl text-xs text-blue-900 ml-40">
                        {taxpayerSession.rif}
                      </h1>
                    </div>
                    <div className="flex justify-start sm:mx-0 md:mx-16 sm:gap-44 md:gap-44 gap-20 mb-5 items-center">
                      <div className="flex space-x-2">
                        <div className="sm:text-lg md:text-xl text-sm text-center text-blue-900 sm:ml-8 md:ml-8 ml-2">
                          {/* quede aqui  */}
                          Contribuyente
                        </div>
                      </div>
                      <h1 className="font-medium sm:text-lg md:text-xl text-xs text-blue-900 sm:ml-16 md:ml-16 ml-1 ">
                        {taxpayerSession.name}
                      </h1>
                    </div>
                    <div className=" sm:mx-8 md:mx-24 mx-2">
                      {renderSelect({
                        label: "Tipo de Licencia",
                        name: "licence_type",
                        value: licenceType,
                        onChange: handleLicenceTypes,
                        options: licenceTypes,
                        required: true,
                        disabled: !showEdit,
                        error: objectLicenceTypeError,
                      })}

                      {renderInput({
                        label: "Número de Licencia",
                        name: "licence_number",
                        value: licenceNumber,
                        onChange: handleLicenceNumberChange,
                        readOnly: false,
                        type: "number",
                        uppercase: false,
                        disabled: !showEdit,
                        error: objectLicenceNumberError,
                      })}

                      {renderInput({
                        label: "Última Fecha de Pago",
                        name: "last_payment_date",
                        value: lastPaymentDate,
                        onChange: (e) => {
                          const selectedDate = new Date(e.target.value);
                          const today = new Date();
                          const minDate = new Date("1930-01-01");

                          if (!e.target.value.trim()) {
                            setObjectLastPaymentDateError(
                              "Debe seleccionar una fecha."
                            );
                          } else if (selectedDate < minDate) {
                            setObjectLastPaymentDateError(
                              "La fecha no puede ser menor al año 1930."
                            );
                            setLastPaymentDate(""); // Resetear el valor
                          } else if (selectedDate > today) {
                            setObjectLastPaymentDateError(
                              "La fecha no puede ser mayor a la del día de hoy."
                            );
                            setLastPaymentDate(""); // Resetear el valor
                          } else {
                            setObjectLastPaymentDateError(""); // Borrar errores previos
                            setLastPaymentDate(e.target.value);
                            handleLastPaymentDateChange(e);
                          }
                        },
                        onBlur: handleLastPaymentDateChange,
                        onKeyDown: (e) => {
                          e.preventDefault(); // Bloquea cualquier entrada manual
                        },
                        readOnly: false,
                        type: "date",
                        uppercase: false,
                        required: true,
                        disabled: !showEdit,
                        error: objectLastPaymentDateError,
                      })}
                    </div>
                    <div className="flex items-center mb-5 sm:mx-8 md:mx-24 mx-2">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-sm md:text-xl sm:text-xl font-montserrat text-blue-900">
                          Imagen del último recibo <br /> de Pago
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleImageUpload}
                          style={{ display: "none" }}
                          accept="image/*,.pdf"
                          disabled={!showEdit}
                        />
                        <div className="flex flex-row items-center gap-4">
                          <div
                            onClick={(!imageBase64 && showEdit) ? handleButtonClick : undefined}
                            className={`shrink-0 ${(!imageBase64 && showEdit) ? "cursor-pointer" : ""}`}
                          >
                            {filename?.endsWith('.pdf') || imageBase64?.startsWith('JVBER') ? (
                              <div className="flex flex-col items-center justify-center bg-gray-200 w-[200px] h-[200px] border rounded-lg">
                                <span className="text-xl font-bold mt-2">PDF</span>
                                <span className="text-sm text-center truncate w-full px-4">{filename || "Documento PDF"}</span>
                              </div>
                            ) : (
                              <Image
                                src={
                                  imageBase64
                                    ? `data:image/png;base64,${imageBase64}`
                                    : "/upload_image.svg"
                                }
                                alt="Imagen"
                                width={200}
                                height={200}
                                className="rounded-lg"
                              />
                            )}
                            {errorImg && (
                              <p className="text-red-600 text-xs md:text-sm sm:text-sm mt-1">
                                {errorImg}
                              </p>
                            )}
                          </div>
                          {imageBase64 && (
                            <div className="flex flex-col space-y-2">
                              <button
                                type="button"
                                className="bg-blue-900 text-white px-4 py-2 rounded shadow hover:bg-blue-800 whitespace-nowrap"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  try {
                                    const isPdf = filename?.endsWith('.pdf') || imageBase64.startsWith('JVBER') || imageBase64.startsWith('data:application/pdf');
                                    let mimeType = isPdf ? 'application/pdf' : 'image/png';
                                    let base64Data = imageBase64;
                                    if (base64Data.startsWith('data:')) {
                                      const matches = base64Data.match(/^data:([a-zA-Z0-9/-]+);base64,(.*)$/);
                                      if (matches) { mimeType = matches[1]; base64Data = matches[2]; }
                                    }
                                    const byteCharacters = atob(base64Data);
                                    const byteNumbers = new Array(byteCharacters.length);
                                    for (let i = 0; i < byteCharacters.length; i++) { byteNumbers[i] = byteCharacters.charCodeAt(i); }
                                    const byteArray = new Uint8Array(byteNumbers);
                                    const blob = new Blob([byteArray], { type: mimeType });
                                    const blobUrl = URL.createObjectURL(blob);
                                    const newWindow = window.open(blobUrl, '_blank');
                                    if (!newWindow) { alert("Por favor, habilita las ventanas emergentes para ver el documento."); }
                                  } catch (err) { console.error("Error abriendo preview: ", err); }
                                }}
                              >
                                Ver Documento
                              </button>
                              {showEdit && (
                                <button
                                  type="button"
                                  className="bg-blue-900 text-white px-4 py-2 rounded shadow hover:bg-blue-800 whitespace-nowrap"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (fileInputRef.current) fileInputRef.current.click();
                                  }}
                                >
                                  Cambiar Archivo
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        {objectImageError && (
                          <p className="text-red-600 text-xs md:text-sm sm:text-sm mt-1">
                            {objectImageError}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    id="current2"
                    className={currentStep === 2 ? "visible " : "hidden"}
                  >
                    <div className="border-t border-gray-300 mt-8 pt-5"></div>
                    <div
                      style={{
                        position: "relative",
                        maxHeight: "400px",
                        overflowY: "auto",
                      }}
                    >
                      <table className=" w-full text-sm text-left  rtl:text-center text-white-fff dark:text-white-fff">
                        <thead
                          className="text-xs text-white-fff  bg-slate-500 "
                          style={{ position: "sticky", top: 0 }}
                        >
                          <tr>
                            <th
                              scope="col"
                              className="px-1 sm:px-3 md:px-6 py-3"
                            >
                              #
                            </th>
                            <th
                              scope="col"
                              className="px-1 sm:px-3 md:px-6 py-3"
                            >
                              Código
                            </th>
                            <th
                              scope="col"
                              className="px-1 sm:px-3 md:px-6 py-3"
                            >
                              Nombre de la actividad
                            </th>
                            <th
                              scope="col"
                              className="px-1 sm:px-3 md:px-6 py-3"
                            >
                              Estatus
                            </th>
                            <th
                              scope="col"
                              className="px-1 sm:px-3 md:px-6 py-3"
                            >
                              <FontAwesomeIcon icon={faEllipsis} />
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {tableData.length === 0 ? (
                            <tr key={0}>
                              <td
                                colSpan={5}
                                className="text-center text-slate-500 sm:text-2xl md:text-2xl text-sm py-4"
                              >
                                Ningún dato disponible en esta tabla.
                              </td>
                            </tr>
                          ) : (
                            tableData.map((data: TableData, index: number) => (
                              <tr
                                key={index}
                                className="bg-white border-b dark:bg-white hover:bg-gray-50 "
                              >
                                <td
                                  id={`first_row_table_${index + 1}`} // Unique ID for each row
                                  scope="row"
                                  className="px-6 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500"
                                >
                                  {data.firstRow}
                                </td>
                                <td
                                  id={`second_row_table_${index + 1}`}
                                  className="px-6 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500"
                                >
                                  {data.secondRow}
                                </td>
                                <td
                                  id={`third_row_table_${index + 1}`}
                                  className="px-6 py-4 font-medium text-slate-500 whitespace-normal dark:text-slate-500"
                                >
                                  {data.thirdRow}
                                </td>
                                <td
                                  id={`fourth_row_table_${index + 1}`}
                                  className="px-6 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500"
                                >
                                  {data.fourthRow}
                                </td>
                                {data.new ? (
                                  <td
                                    id={`fifth_row_table_${index + 1}`}
                                    className="px-6 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500"
                                  >
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteRow(index)}
                                    >
                                      <FontAwesomeIcon
                                        icon={faTrashCan}
                                        className="font-medium text-slate-500 dark:text-slate-500 *:ine"
                                      />
                                    </button>
                                  </td>
                                ) : (
                                  <td></td>
                                )}
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                    <div className="border-t border-gray-300 mt-8 pt-5"></div>

                    {showEdit && (
                      <button
                        onClick={getModalActivities}
                        type="button"
                        className="mt-2 mb-2 justify-end py-2 px-6 bg-slate-500 hover:bg-slate-600 text-white font-montserrat font-normal rounded-3xl"
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>Añadir Registro</b>
                        </p>
                      </button>
                    )}
                    <ModalCreateActivity
                      isVisible={showModalCreateActivities}
                      onClose={() => setModalCreateActivities(false)}
                      onCreate={handleAddActivity}
                    />
                  </div>
                  {v2 && (
                    <div
                      id="current3"
                      className={currentStep === 3 ? "visible " : "hidden"}
                    >
                      <div className="border-t border-gray-300 mt-3 pt-2"></div>

                      <h1 className="font-bold md:text-2xl sm:text-lg text-sm text-center text-blue-900 opacity-80 ml-8">
                        Requisitos
                      </h1>
                      <div className="border-t border-gray-300 mt-3 pt-5"></div>
                      <div className="container mx-auto px-0 mb-2 sm:px-4 md:px-4 py-5">
                        {requirements.map((requirement) => (
                          <>
                            <div
                              key={requirement.expedient_id}
                              className="flex flex-col mb-4 border-2 p-2 rounded-lg border-gray-200 bg-slate-200 text-blue-900 shadow-2xl shadow-gray-300"
                              data-expedient-parent-id={
                                requirement.expedient_patent_id
                              }
                              id={`expedient-#${requirement.expedient_id}`}
                            >
                              {/* Nombre del requisito */}
                              <div className="mb-2">
                                <h3 className="text-blue-900 font-bold sm:text-xl md:text-xl text-sm">
                                  {requirement.name}
                                </h3>
                              </div>

                              {/* Contenedor principal con scroll horizontal en mobile */}
                              <div className="md:grid md:grid-cols-5 md:gap-6">
                                {/* Contenedor interno para scroll en mobile */}
                                <div className="flex overflow-x-auto pb-2 md:contents">
                                  {/* Input Número */}
                                  <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-4">
                                    <div className="flex flex-col items-center h-full">
                                      <label
                                        htmlFor={`data-name-${requirement.expedient_id}`}
                                        className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
                                      >
                                        Número
                                      </label>
                                      <input
                                        type="text"
                                        id={`data-name-${requirement.expedient_id}`}
                                        name="number"
                                        className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 ${
                                          getChecked(requirement) || !isEditing
                                            ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                            : "text-blue-900"
                                        }`}
                                        value={requirement.number || ""}
                                        onChange={(e) => {
                                          handleInputChange(
                                            e,
                                            requirement.expedient_id
                                          );
                                        }}
                                        disabled={
                                          getChecked(requirement) || !isEditing
                                        }
                                      />
                                    </div>
                                  </div>

                                  {/* Input Fecha de Expedición */}
                                  <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                                    <div className="flex flex-col items-center h-full">
                                      <label
                                        htmlFor={`data-date-expedition-${requirement.expedient_id}`}
                                        className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
                                      >
                                        Fecha de Expedición
                                      </label>
                                      <input
                                        type="date"
                                        id={`data-date-expedition-${requirement.expedient_id}`}
                                        name="date_expedition"
                                        className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 ${
                                          getChecked(requirement) || !isEditing
                                            ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                            : "text-blue-900"
                                        }`}
                                        value={
                                          requirement.date_expedition || ""
                                        }
                                        onKeyDown={(e) => e.preventDefault()}
                                        onChange={(e) => {
                                          const today = new Date()
                                            .toISOString()
                                            .split("T")[0];
                                          const minDate = new Date("1930-01-01")
                                            .toISOString()
                                            .split("T")[0];

                                          if (!e.target.value.trim()) {
                                            alert(
                                              "Debe seleccionar una fecha."
                                            );
                                          } else if (e.target.value < minDate) {
                                            alert(
                                              "La fecha de expedición no puede ser menor al año 1930."
                                            );
                                            e.target.value = "";
                                          } else if (e.target.value > today) {
                                            alert(
                                              "La fecha de expedición no puede ser mayor al día de hoy."
                                            );
                                            e.target.value = "";
                                          } else {
                                            handleInputChange(
                                              e,
                                              requirement.expedient_id
                                            );
                                          }
                                        }}
                                        disabled={
                                          getChecked(requirement) || !isEditing
                                        }
                                      />
                                    </div>
                                  </div>

                                  {/* Input Fecha de Expiración */}
                                  <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                                    <div className="flex flex-col items-center h-full">
                                      <label
                                        htmlFor={`data-date-expiration-${requirement.expedient_id}`}
                                        className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
                                      >
                                        Fecha de Expiración
                                      </label>
                                      <input
                                        type="date"
                                        id={`data-date-expiration-${requirement.expedient_id}`}
                                        name="date_expiration"
                                        className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 ${
                                          getChecked(requirement) || !isEditing
                                            ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                            : "text-blue-900"
                                        }`}
                                        value={
                                          requirement.date_expiration || ""
                                        }
                                        onKeyDown={(e) => e.preventDefault()}
                                        onChange={(e) => {
                                          const today = new Date()
                                            .toISOString()
                                            .split("T")[0];
                                          const minDate = new Date("1930-01-01")
                                            .toISOString()
                                            .split("T")[0];

                                          if (!e.target.value.trim()) {
                                            alert(
                                              "Debe seleccionar una fecha."
                                            );
                                          } else if (e.target.value < minDate) {
                                            alert(
                                              "La fecha de expiración no puede ser menor al año 1930."
                                            );
                                            e.target.value = "";
                                          } else if (e.target.value < today) {
                                            alert(
                                              "La fecha de expiración no puede ser menor al día de hoy."
                                            );
                                            e.target.value = "";
                                          } else {
                                            handleInputChange(
                                              e,
                                              requirement.expedient_id
                                            );
                                          }
                                        }}
                                        disabled={
                                          getChecked(requirement) || !isEditing
                                        }
                                      />
                                    </div>
                                  </div>

                                  {/* Input Imagen */}
                                  <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                                    <div className="flex flex-col items-center h-full">
                                      <label
                                        htmlFor={`data-image-${requirement.expedient_id}`}
                                        className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
                                      >
                                        Imagen
                                      </label>
                                      <label
                                        htmlFor={`file-input-${requirement.expedient_id}`}
                                        className="relative cursor-pointer"
                                      >
                                        <input
                                          type="file"
                                          id={`file-input-${requirement.expedient_id}`}
                                          name="file"
                                          accept="image/*,.pdf"
                                          onChange={(event) =>
                                            handleFileReqChange(
                                              event,
                                              requirement.expedient_id
                                            )
                                          }
                                          disabled={
                                            getChecked(requirement) ||
                                            !isEditing
                                          }
                                          className="hidden"
                                        />
                                        <div className="flex items-center justify-center w-full">
                                          <div
                                            className={`flex items-center justify-center text-center px-4 py-2 max-w-[140px] truncate ${
                                              getChecked(requirement) ||
                                              !isEditing
                                                ? "bg-orange-400 bg-opacity-30 rounded-lg"
                                                : "bg-red-500 rounded-lg shadow-md hover:bg-orange-400 transition duration-300"
                                            }`}
                                          >
                                            <span className="sm:text-base md:text-base text-xs text-white text-truncate">
                                              {requirement.file
                                                ? requirement.file.name
                                                : "Subir Archivo"}
                                            </span>
                                          </div>
                                        </div>
                                      </label>
                                    </div>
                                  </div>

                                  {/* Checkbox Lo Tengo */}
                                  <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                                    <div className="flex flex-col items-center h-full">
                                      <label
                                        htmlFor={`data-have-${requirement.expedient_id}`}
                                        className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
                                      >
                                        Lo Tengo
                                      </label>
                                      <label className="flex items-center switch">
                                        <input
                                          type="checkbox"
                                          id={`data-have-${requirement.expedient_id}`}
                                          name="have"
                                          checked={getChecked(requirement)}
                                          onChange={(e) =>
                                            handleInputChange(
                                              e,
                                              requirement.expedient_id
                                            )
                                          }
                                          disabled={getEdit(requirement, isEditing)}
                                        />

                                        <span className="slider"></span>
                                      </label>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              {requirement.mandatory_document ? (
                                <div className="text-red-600 text-xs sm:text-sm text-center mt-6">
                                  Este requisito es obligatorio cargarlo.
                                </div>
                              ) : null}
                            </div>
                            <p
                              id={`error-file-${requirement.expedient_id}`}
                              className="text-red-600 flex justify-center text-xs sm:text-base md:text-base"
                            ></p>
                          </>
                        ))}
                        {errorExpedients && (
                          <p className="text-red-600 flex justify-center text-xs sm:text-base md:text-base">
                            {errorExpedients}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                  <div
                    id="current4"
                    className={currentStep === 4 ? "visible " : "hidden"}
                  >
                    <div className="border-t border-gray-300 pt-2 mt-4 "></div>

                    <h1 className="font-semibold md:text-2xl sm:text-lg text-sm text-center text-blue-900 opacity-80 ml-8">
                      Ubicación de la Licencia
                    </h1>
                    <div className="border-t border-gray-300 mt-3 pt-5"></div>
                    <div className="flex mb-5 justify-start sm:gap-32 md:gap-48 sm:mx-1 md:mx-16  items-center">
                      <div className="flex space-x-2">
                        <div className="sm:text-lg md:text-xl text-xs text-blue-900 text-center sm:ml-8 md:ml-8 ml-2">
                          Estado
                        </div>
                      </div>
                      <h1 className="font-medium ml-28 sm:text-lg md:text-xl text-xs text-blue-900  ">
                        {townhallData.state}
                      </h1>
                    </div>
                    <div className="flex mb-5 justify-start sm:gap-32 md:gap-48 sm:mx-1 md:mx-16  items-center">
                      <div className="flex space-x-2">
                        <div className="sm:text-lg md:text-xl text-xs text-center text-blue-900 sm:ml-8 md:ml-8 ml-2">
                          Municipio
                        </div>
                      </div>
                      <h1 className="font-medium ml-24 sm:text-lg md:text-xl text-xs text-blue-900 ">
                        {townhallData.municipality}
                      </h1>
                    </div>
                    <div className=" sm:mx-8 md:mx-24 mx-2">
                      {renderSelect({
                        label: "Parroquia",
                        name: "parish",
                        value: parish,
                        onChange: handleParishes,
                        options: parishes,
                        required: true,
                        disabled: !showEdit,
                        error: objectParishError,
                      })}

                      {renderInput({
                        label: "Sector",
                        name: "sector",
                        value: sector,
                        onChange: handleSectorChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        disabled: !showEdit,
                        error: objectSectorError,
                      })}

                      {renderInput({
                        label: "Calle/Avenida",
                        name: "street",
                        value: street,
                        onChange: handleStreetChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        disabled: !showEdit,
                        error: objectStreetError,
                      })}

                      {renderInput({
                        label: "Edif/Local/Casa",
                        name: "building",
                        value: building,
                        onChange: handleBuildingChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        disabled: !showEdit,
                        error: objectBuildingError,
                      })}

                      {renderInput({
                        label: "Número Edif/Local/Casa",
                        name: "building_number",
                        value: buildingNumber,
                        onChange: handleBuildingNumberChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        disabled: !showEdit,
                        error: objectBuildingNumberError,
                      })}
                    </div>
                  </div>
                  <div
                    id="current5"
                    className={currentStep === 5 ? "visible " : "hidden"}
                  >
                    <div className="border-t border-gray-300 pt-2 mt-4 "></div>

                    <h1 className="font-bold sm:text-lg md:text-2xl text-sm text-center text-blue-900 opacity-80 ml-8">
                      Ubicación de la Licencia
                    </h1>
                    <div className="border-t border-gray-300 mt-3 pt-5"></div>

                    <MyMap
                      onLocationChange={handleLocationChange}
                      initialLat={lat}
                      initialLon={lon}
                      active={isEditing}
                    />
                  </div>
                  <div
                    id="current6"
                    className={currentStep === 6 ? "visible " : "hidden"}
                  >
                    <div className="border-t border-gray-300 pt-2 mt-3 "></div>

                    <h1 className="font-bold md:text-2xl sm:text-xl text-sm text-center text-blue-900 opacity-80 ml-8 md:mt-5m md:mt-5 mt-1">
                      Número Cédula Catastral
                    </h1>
                    <div className="border-t border-gray-300 mt-3 pt-5"></div>
                    <div className="mt-5 sm:mx-8 md:mx-24 mx-2">
                      {renderInput({
                        label: "Número de Cédula Catastral",
                        name: "cadastral_number",
                        value: cadastralNumber,
                        onChange: handleCadastralNumberChange,
                        readOnly: false,
                        type: "string",
                        uppercase: false,
                        required: true,
                        disabled: !showEdit,
                        error: objectCadastralNumberError,
                      })}

                      {renderInput({
                        label: "Área del terreno en m²",
                        name: "land_area",
                        value: landArea,
                        onChange: handleLandAreaChange,
                        readOnly: false,
                        type: "number",
                        uppercase: false,
                        required: true,
                        disabled: !showEdit,
                        error: objectLandAreaError,
                      })}

                      {renderInput({
                        label: "Área de construcción en m²",
                        name: "construction_area",
                        value: constructionArea,
                        onChange: handleConstructionAreaChange,
                        readOnly: false,
                        type: "number",
                        uppercase: false,
                        required: true,
                        disabled: !showEdit,
                        error: objectConstructionAreaError,
                      })}
                    </div>
                    <h1 className="font-montserrat sm:text-xl md:text-2xl text-xs text-center text-blue-900 opacity-80 ml-8 -mt-1 sm:mt-8 md:mt-16">
                      Cargue 4 Fotos del Establecimiento
                    </h1>
                    <div className="border-t border-gray-300 mt-3 pt-5"></div>

                    <div className="date_payment_economic flex justify-center mb-5 items-center mx-auto">
                      {/* INPUT DE LAS IMAGENES */}
                      <div>
                        {images.length < 4 && (
                          <p className="text-center mb-2 text-blue-900 text-xs sm:text-base md:text-base">
                            Puedes cargar {4 - images.length} imagen(es) más
                          </p>
                        )}

                        {showEdit && images.length < 4 && (
                          <label
                            htmlFor="image-input"
                            className="relative cursor-pointer "
                          >
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              id="image-input"
                              onChange={handleImageUploadNew}
                              disabled={images.length >= 4}
                              style={{ display: "none" }}
                            />

                            <div className="flex items-center justify-center w-full max-w-[300px] mx-auto mb-4">
                              <div className="flex items-center justify-center text-center w-48 h-12 bg-gray-100 rounded-lg shadow-md hover:bg-gray-200 transition duration-300">
                                <svg
                                  className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400"
                                  aria-hidden="true"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 20 16"
                                >
                                  <path
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                                  />
                                </svg>

                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                  seleccionar archivos
                                </span>
                              </div>
                            </div>
                          </label>
                        )}

                        {error && (
                          <p
                            className="text-center text-xs sm:text-lg md:text-base"
                            style={{ color: "red" }}
                          >
                            {error}
                          </p>
                        )}
                        <div
                          style={{
                            display: "flex",
                            gap: "10px",
                            marginTop: "20px",
                          }}
                        >
                          {images.map((image, index) => (
                            <div key={index} style={{ position: "relative" }}>
                              <img
                                src={URL.createObjectURL(image.file)}
                                alt={`imagen-${index}`}
                                className="w-[100px] h-[100px] sm:w-[100px] sm:h-[100px] md:w-[200px] md:h-[200px]  object-cover rounded-lg border-2 border-blue-900 justify-between sm:mx-2 md:mx-2 "
                              />
                              {showEdit && (
                                <button
                                  onClick={(e) => handleRemoveImage(e, index)}
                                  className="absolute top-2 cursor-pointer  justify-center right-4 rounded-full bg-slate-400 text-white hover:bg-red-700"
                                  style={{
                                    width: "25px",
                                    height: "25px",
                                    fontSize: "40px",
                                    lineHeight: "18px",
                                    textAlign: "center",
                                    bottom: "4px",
                                  }}
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    {objectImageError && (
                      <p className="text-red-600  flex justify-center text-center text-xs sm:text-lg md:text-base">
                        {objectImageError}
                      </p>
                    )}
                  </div>
                </div>

                <Modal
                  isVisible={showModal}
                  onClose={() => setShowModal(false)}
                />

                {currentStep === 1 && (
                  <div className="flex justify-end my-2 mb-10 mr-4 ">
                    <button
                      type="button"
                      className="mt-2 mb-10 justify-end py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                      onClick={() => {
                        // Validación para currentStep === 2
                        if (licenceType == "") {
                          setObjectLicenceTypeError(
                            "Debe seleccionar el tipo de Licencia antes de continuar"
                          );
                          return;
                        }
                        setObjectLicenceTypeError("");

                        if (!licenceNumber) {
                          setObjectLicenceNumberError(
                            "Debe ingresar el número de la Licencia antes de continuar."
                          );
                          return; // Evita que el usuario avance si hay errores
                        }
                        setObjectLicenceNumberError("");

                        if (!lastPaymentDate) {
                          setObjectLastPaymentDateError(
                            "Debe seleccionar la última fecha de pago antes de continuar"
                          );
                          return;
                        }
                        setObjectLastPaymentDateError("");

                        if (!imageBase64) {
                          setObjectImageError(
                            "Debe subir una imagen antes de continuar"
                          );
                          return;
                        }

                        handleNext();
                      }}
                    >
                      <p className="flex-1 justify-end text-xs sm:text-sm md:text-base ">
                        <b>SIGUIENTE</b>
                      </p>
                    </button>
                  </div>
                )}
                {currentStep == 2 && (
                  <div className="flex  justify-between mb-10 ml-4">
                    <div className="flex justify-end my-2">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-2 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ANTERIOR</b>
                        </p>
                      </button>
                    </div>

                    {/* Botón "SIGUIENTE" siempre visible en la Vista 2*/}
                    <div className="flex  justify-center mr-4 ">
                      <div className="flex justify-start my-2">
                        <button
                          type="button"
                          className="mt-2 mr-0  md:mr-0 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={send_ids}
                        >
                          <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                            <b>SIGUIENTE</b>
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {currentStep == 3 && (
                  <div className="flex  justify-between mb-10 ml-4">
                    <div className="flex justify-end my-2">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-2 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ANTERIOR</b>
                        </p>
                      </button>
                    </div>

                    {/* Botón "SIGUIENTE" siempre visible en la Vista 2*/}
                    <div className="flex  justify-center mr-4">
                      <div className="flex justify-start my-2">
                        <button
                          type="button"
                          className="mt-2 mr-0  md:mr-0 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            if (v2) {
                              if (!validateRequirements()) {
                                // Detener el proceso si la validación falla
                                setErrorExpedients(
                                  "Se deben llenar todos los datos de los requisitos que posea."
                                );
                                return;
                              }
                              const isValidFileSize =
                                validateSizeFiles(requirements);
                              if (isValidFileSize) {
                                setErrorExpedients(
                                  "El tamaño total de los archivos adjuntos en los requisitos excede el límite máximo de 7 MB"
                                );
                                return;
                              }
                              // Continuar con el proceso si la validación fue exitosa
                              setErrorExpedients("");
                            }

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
                {currentStep == 4 && (
                  <div className="flex  justify-between mb-10 ml-4">
                    <div className="flex justify-end my-2">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-2 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ANTERIOR</b>
                        </p>
                      </button>
                    </div>

                    {/* Botón "SIGUIENTE" siempre visible en la Vista 2*/}
                    <div className="flex  justify-center mr-4">
                      <div className="flex justify-start my-2">
                        <button
                          type="button"
                          className="mt-2 mr-0  md:mr-0 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            // Validación para currentStep === 2
                            if (!parish) {
                              setObjectParishError(
                                "Debe agregar la parroquia antes de continuar."
                              );
                              return;
                            }
                            setObjectParishError("");

                            if (!sector) {
                              setObjectSectorError(
                                "Debe ingresar el sector antes de continuar."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setObjectSectorError("");

                            if (!street) {
                              setObjectStreetError(
                                "Debe seleccionar la calle antes de continuar."
                              );
                              return;
                            }
                            setObjectStreetError("");

                            if (!building) {
                              setObjectBuildingError(
                                "Debe ingresar el edificio antes de continuar."
                              );
                              return;
                            }
                            setObjectBuildingError("");

                            if (!buildingNumber) {
                              setObjectBuildingNumberError(
                                "Debe ingresar el número del edificio antes de continuar."
                              );
                              return;
                            }
                            setObjectBuildingNumberError("");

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
                {currentStep == 5 && (
                  <div className="flex  justify-between mb-10 ml-4">
                    <div className="flex justify-end my-2">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-2 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ANTERIOR</b>
                        </p>
                      </button>
                    </div>

                    {/* Botón "SIGUIENTE" siempre visible en la Vista 2*/}
                    {v2 && (
                      <div className="flex justify-start my-2 mr-4">
                        <button
                          type="button"
                          className="mt-2 mr-0  md:mr-0 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={handleNext}
                        >
                          <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                            <b>SIGUIENTE</b>
                          </p>
                        </button>
                      </div>
                    )}
                    {!v2 && (
                      <div className="flex justify-center mr-4">
                        <div className="flex justify-end my-2">
                          {showEdit && (
                            <button
                              type="button"
                              className="mt-2 mr-0  md:mr-0 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                              onClick={() => {
                                if (!cadastralNumber) {
                                  setObjectCadastralNumberError(
                                    "Debe seleccionar la cédula catastral antes de continuar."
                                  );
                                  return;
                                }
                                setObjectCadastralNumberError("");

                                if (!landArea) {
                                  setobjectLandAreaError(
                                    "Debe ingresar el área en metros cuadrados antes de continuar."
                                  );
                                  return;
                                }
                                setobjectLandAreaError("");

                                if (!constructionArea) {
                                  setObjectConstructionAreaError(
                                    "Debe ingresar el área en metros cuadrados antes de continuar."
                                  );
                                  return;
                                }
                                setObjectConstructionAreaError("");

                                if (images.length < 4) {
                                  setObjectImageError(
                                    "Por favor, cargue las 4 imágenes requeridas antes de continuar."
                                  );
                                  return;
                                }
                                setObjectImageError("");
                                setShowModal(true);
                              }}
                            >
                              <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                                <b>SIGUIENTE</b>
                              </p>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {v2 && currentStep === 6 && (
                  <div className="flex  justify-between mb-10 ml-4">
                    <div className="flex justify-end my-2">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                          <b>ANTERIOR</b>
                        </p>
                      </button>
                    </div>
                    <div className="flex justify-end my-2">
                      {showEdit && (
                        <button
                          type="button"
                          className="mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            if (!cadastralNumber) {
                              setObjectCadastralNumberError(
                                "Debe seleccionar la cédula catastral antes de continuar."
                              );
                              return;
                            }
                            setObjectCadastralNumberError("");

                            if (!landArea) {
                              setobjectLandAreaError(
                                "Debe ingresar el área en metros cuadrados antes de continuar."
                              );
                              return;
                            }
                            setobjectLandAreaError("");

                            if (!constructionArea) {
                              setObjectConstructionAreaError(
                                "Debe ingresar el área en metros cuadrados antes de continuar."
                              );
                              return;
                            }
                            setObjectConstructionAreaError("");

                            if (images.length < 4) {
                              setObjectImageError(
                                "Por favor, cargue las 4 imágenes requeridas antes de continuar."
                              );
                              return;
                            }
                            setObjectImageError("");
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
                )}
              </div>
            </div>
          </div>
        </form>
        <FooterEn />
      </div>
    </>
  );
};

export default RecordActivityEconomicLicense;
