"use client";
import fetchData from "@/app/components/FetchData";

import {
  useState,
  useEffect,
  ChangeEvent,
  FormEvent,
  useContext,
  useCallback,
} from "react";
import LoadingOverlay from "@/app/components/Loader";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Modal from "@/app/components/Modal/Modal";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";
import FooterEn from "@/app/components/Footer/FooterEn";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { CircularProgressbar } from "react-circular-progressbar";
import MyMap from "@/app/components/Maps/Maps";
import "react-circular-progressbar/dist/styles.css";
import { GlobalContext } from "@/app/context/GlobalContext";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import { validateSizeFiles } from "@/utils/file_utils";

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

type Use = {
  id: number;
  name: string;
};

interface Requirement {
  requirement_id: number; // Identificador único del requisito
  name: string; // Identificador del expediente padre
  number?: string; // Número (opcional)
  code_req: string; // Nombre del requisito
  have?: boolean; // Booleano para indicar si tiene el requisito
  owner_vehicle?: boolean; // Booleano para indicar si tiene el requisito
  expedition_date?: boolean; // Número (opcional)
  expiration_date?: boolean; // Fecha de expedición (opcional)
  date_expiration?: string; // Fecha de expiración (opcional)
  date_expedition?: string; // Fecha de expiración (opcional)
  file?: File | null; // Archivo adjunto (opcional)
}

interface StateColors {
  [key: string]: string;
}

const states = {
  draft: "Borrador",
  declared_valid: "Declaración Válida",
  valid: "Vigente",
  defeated: "Vencida",
  cancel: "Cancelar",
  exonerated: "Exonerado",
  disabled: "Deshabilitado",
  "in review": "En Revisión",
};
const condition = {
  updated: "Actualizada",
  outdated: "Desactualizada",
};

const stateColors: StateColors = {
  declared_valid: "#3cb521",
  defeated: "#ff0000",
  updated: "#3cb521",
  outdated: "#ff3636",
};

const getColorForState = (state: string): string => {
  return stateColors[state] || "#999999";
};

export default function RecordPatentProperty() {
  useDocumentTitle("Inmuebles Urbanos y Peri Urbanos");

  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

  const [showModal, setShowModal] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [conditionPP, setConditionPP] = useState("");
  const [rif, setRif] = useState("");
  const [name, setName] = useState("");
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [townhallData, setTownhall] = useState<ITaxpayer | null>(null);

  const [code, setCode] = useState("");
  const [statePro, setStatePro] = useState("");

  const [cadastralRecord, setCadastralRecord] = useState("");
  const [cadastralRecordError, setCadastralRecordError] = useState("");

  const [cadastralCard, setCadastralCard] = useState("");
  const [cadastralCardError, setCadastralCardError] = useState("");

  const [folio, setFolio] = useState("");
  const [folioError, setFolioError] = useState("");

  const [volume, setVolume] = useState("");
  const [volumeError, setVolumeError] = useState("");

  const [quarter, setQuarter] = useState("");
  const [quarterError, setQuarterError] = useState("");

  const [date, setDate] = useState("");
  const [dateError, setDateError] = useState("");

  const [protocol, setProtocol] = useState("");
  const [protocolError, setProtocolError] = useState("");

  const [uses, setUses] = useState<Use[]>([]);
  const [use, setUse] = useState("");
  const [useError, setUseError] = useState("");

  const [propertyType, setPropertyType] = useState("");
  const [propertyTypeError, setPropertyTypeError] = useState("");

  const [landArea, setLandArea] = useState("");
  const [landAreaError, setLandAreaError] = useState("");

  const [constructionArea, setConstructionArea] = useState("");
  const [constructionAreaError, setConstructionAreaError] = useState("");

  const [north, setNorth] = useState("");
  const [northError, setNorthError] = useState("");

  const [south, setSouth] = useState("");
  const [southError, setSouthError] = useState("");

  const [east, setEast] = useState("");
  const [eastError, setEastError] = useState("");

  const [west, setWest] = useState("");
  const [westError, setWestError] = useState("");

  const [parishes, setParishes] = useState<Use[]>([]);
  const [parish, setParish] = useState("");
  const [parishError, setParishError] = useState("");

  const [street, setStreet] = useState("");
  const [streetError, setStreetError] = useState("");

  const [sector, setSector] = useState("");
  const [sectorError, setSectorError] = useState("");

  const [home, setHome] = useState("");
  const [homeError, setHomeError] = useState("");

  const [number, setNumber] = useState("");
  const [numberError, setNumberError] = useState("");

  const [residents, setResidents] = useState<Use[]>([]);
  const [resident, setResident] = useState("");
  const [residentError, setResidentError] = useState("");

  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [errorExpedients, setErrorExpedients] = useState("");

  const [lat, setLat] = useState(0);
  const [lon, setLon] = useState(0);

  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;
  const steps: any = 4;

  const { state, dispatch } = useContext(GlobalContext);

  const router = useRouter();

  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/patent/patentProperty");
    } else {
      return state.value.id;
    }
  }, [state.value, router]);

  function getFromLocalStorage(key: any) {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : null;
    } catch (error) {
      console.error("Error getting from localStorage:", error);
      return null;
    }
  }

  function saveToLocalStorage(key: any, value: any) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        const fetchProperty = async () => {
          const storedRecord = getFromLocalStorage(`patentProperty`);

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
                patent_id: storedRecord,
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/record/patent/property`,
                { token }
              );
              if (result) {
                saveRecordValues(result.property);
              }
            } else if (storedRecord !== record_id) {
              const data = {
                patent_id: record_id,
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/record/patent/property`,
                { token }
              );
              if (result) {
                saveRecordValues(result.property);
                saveToLocalStorage(`patentProperty`, record_id);
              }
            } else {
              const data = {
                patent_id: record_id,
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/record/patent/property`,
                { token }
              );
              if (result) {
                saveRecordValues(result.property);
                saveToLocalStorage(`patentProperty`, record_id);
              }
            }
          } else {
            const data = {
              patent_id: getId(),
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(
              `${url}/website/record/patent/property`,
              { token }
            );
            if (result) {
              saveRecordValues(result.property);
              saveToLocalStorage(`patentProperty`, getId());
            }
          }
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
            setName(result.taxpayer_session.name);
          }
        };
        fetchTaxpayer();
        fetchProperty();
      }
    }
  }, [session, router, url, secretKey]);

  const saveRecordValues = (result: any) => {
    setCode(result.code);
    setStatePro(result.state);
    setCadastralRecord(result.cadastral_record);
    setCadastralCard(result.cadastral_card);
    setFolio(result.patent_folio);
    setVolume(result.patent_volume);
    setQuarter(result.patent_quarter);
    setDate(result.patent_date);
    setProtocol(result.patent_protocol);
    setUse(result.use_id);
    setPropertyType(result.property_type);
    setLandArea(result.land_area);
    setConstructionArea(result.construction_area);
    setNorth(result.patent_coor_north);
    setSouth(result.patent_coor_south);
    setEast(result.patent_coor_east);
    setWest(result.patent_coor_west);
    setParish(result.parish_id);
    setSector(result.sector);
    setStreet(result.street);
    setHome(result.home);
    setNumber(result.number);
    setResident(result.resident_in_id);
    setLat(result.lat);
    setLon(result.lng);
    setConditionPP(result.property_condition);
  };

  //UseEffects De busqueda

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
    const fetchUses = async () => {
      const result = await fetchData(`${url}/website/get/uses`, {});
      if (result) {
        setUses(result.uses);
      }
    };
    fetchUses();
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

  useEffect(() => {
    const fetchResidents = async () => {
      const result = await fetchData(`${url}/website/get/residents`, {});
      if (result) {
        setResidents(result.residents);
      }
    };
    fetchResidents();
  }, [url]);

  useEffect(() => {
    console.log(requirements); // Verificar el estado actualizado
  }, [requirements]);

  const handleNext = async () => {
    const forms = [
      document.getElementById("current1"),
      document.getElementById("current2"),
      document.getElementById("current3"),
      document.getElementById("current4"),
    ];

    forms.forEach((form, index) => {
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
    ];

    if (currentStep > 1) {
      forms.forEach((form, index) => {
        if (form) {
          form.style.display = index === currentStep - 2 ? "block" : "none";
        }
      });

      setCurrentStep((prevStep) => prevStep - 1);
    }
  };

  const handleCadastralRecordChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const valor = event.target.value;

    if (valor === "does not have") {
      setCadastralCard("");
    }

    setCadastralRecord(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setCadastralRecordError("");
    }
  };

  const handleFolioChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setFolio(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setFolioError("");
    }
  };

  const handleVolumeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setVolume(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setVolumeError("");
    }
  };

  const handleQuarterChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setQuarter(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setQuarterError("");
    }
  };

  const handleLandAreaChange = (event: ChangeEvent<HTMLInputElement>) => {
    let valor = event.target.value.replace(",", "."); // aceptar coma como decimal
    // Permitir solo números y un punto decimal
    if (/^\d*\.?\d*$/.test(valor)) {
      setLandArea(valor);
      if (valor) {
        setLandAreaError("");
      }
    }
  };

  const handleConstructionAreaChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    let valor = event.target.value.replace(",", ".");
    if (/^\d*\.?\d*$/.test(valor)) {
      setConstructionArea(valor);
      if (valor) {
        setConstructionAreaError("");
      }
    }
  };
  const formatToTwoDecimals = (valor: string) => {
    if (valor === "" || isNaN(Number(valor))) return "";
    return Number(valor).toFixed(2);
  };

  const handleLandAreaBlur = () => {
    setLandArea(formatToTwoDecimals(landArea));
  };

  const handleConstructionAreaBlur = () => {
    setConstructionArea(formatToTwoDecimals(constructionArea));
  };

  const handleDateChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDate(event.target.value);
    if (event.target.value.trim()) {
      setDateError("");
    }
  };

  const handleProtocolChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setProtocol(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setProtocolError("");
    }
  };

  const handleUseChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setUse(event.target.value);
    if (event.target.value.trim()) {
      setUseError("");
    }
  };

  const handlePropertyTypeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;

    setPropertyType(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setPropertyTypeError("");
    }
  };

  const handleCadastralCardChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setCadastralCard(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setCadastralCardError("");
    }
  };

  const handleNorthChange = (event: ChangeEvent<HTMLInputElement>) => {
    setNorth(event.target.value);
    if (event.target.value.trim()) {
      setNorthError("");
    }
  };

  const handleSouthChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSouth(event.target.value);
    if (event.target.value.trim()) {
      setSouthError("");
    }
  };

  const handleEastChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEast(event.target.value);
    if (event.target.value.trim()) {
      setEastError("");
    }
  };

  const handleWestChange = (event: ChangeEvent<HTMLInputElement>) => {
    setWest(event.target.value);
    if (event.target.value.trim()) {
      setWestError("");
    }
  };

  const handleSectorChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSector(event.target.value);
    if (event.target.value.trim()) {
      setSectorError("");
    }
  };
  const handleStreetChange = (event: ChangeEvent<HTMLInputElement>) => {
    setStreet(event.target.value);
    if (event.target.value.trim()) {
      setStreetError("");
    }
  };
  const handleHomeChange = (event: ChangeEvent<HTMLInputElement>) => {
    setHome(event.target.value);
    if (event.target.value.trim()) {
      setHomeError("");
    }
  };
  const handleNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    setNumber(event.target.value);
    if (event.target.value.trim()) {
      setNumberError("");
    }
  };

  const handleParishesChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setParish(event.target.value);
    if (event.target.value.trim()) {
      setParishError("");
    }
  };

  const handleResidentChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setResident(event.target.value);
    if (event.target.value.trim()) {
      setResidentError("");
    }
  };

  const searchRequeriments = async () => {
    setIsLoading(true);
    const storedRecord = getFromLocalStorage(`patentProperty`);

    const data = {
      use_id: use,
      patentId: storedRecord,
    };

    const token = jwt.sign(data, `${secretKey}`);
    const result: any = await fetchData(
      `${url}/website/patent/property/consult/requierement`,
      {
        token,
      }
    );
    if (result) {
      for (let index = 0; index < result.data.length; index++) {
        const requirement = result.data[index];
        if (requirement.attachment_id) {
          requirement.file = base64ToFile(
            requirement.binary,
            requirement.filename,
            requirement.filetype
          );
        }
      }
      setRequirements(result.data);
      handleNext();
    }
    setIsLoading(false);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    expedient_id: number
  ) => {
    const { name, value, type, checked } = e.target;

    setRequirements((prev) =>
      prev.map((req) =>
        req.requirement_id === expedient_id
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
  };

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
            conf.requirement_id === expedient_id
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
              conf.requirement_id === expedient_id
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
              conf.requirement_id === expedient_id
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
          req.requirement_id === expedient_id
            ? {
                ...req,
                file: file, // Guardar el archivo en el estado
              }
            : req
        )
      );
    }
  };

  const handleLocationChange = (newLat: number, newLon: number) => {
    setLat(newLat);

    setLon(newLon);
  };

  const validateRequirements = () => {
    for (let requirement of requirements) {
      // Si el campo "have" es falso, validar los otros campos
      if (!requirement.have) {
        if (requirement.expedition_date) {
          if (
            !requirement.number ||
            !requirement.file ||
            !requirement.expedition_date
          ) {
            return false;
          }
        } else if (requirement.number) {
          if (!requirement.number || !requirement.file) {
            return false;
          }
        } else if (
          !requirement.number ||
          !requirement.date_expedition ||
          !requirement.date_expiration ||
          !requirement.file
        ) {
          return false;
        }
      }
    }
    // Si todos los requerimientos cumplen las validaciones, continuar el proceso
    return true;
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

  const collectData = async () => {
    const expedientData = await Promise.all(
      requirements.map(async (requirement) => {
        const expedientId = requirement["requirement_id"];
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
            // expedient_patent_id: expedientPatentId,
            code_req: documentNumber,
            expedition_date: dateRequest,
            expiration_date: dateDue,
            filename: filename,
            filetype: filetype,
            binary: binary, // base64
          };
        } else {
          return {
            expedient_id: expedientId,
            has_payment_receipt: 1,
            // expedient_patent_id: expedientPatentId,
          };
        }
      })
    );

    return JSON.stringify(expedientData);
  };

  const writeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();
    const expedients = await collectData();
    const storedRecord = getFromLocalStorage(`patentProperty`);

    const data = {
      patent_id: storedRecord,
      taxpayer_id: Number(session.user.taxpayer_session),
      cadastral_record: cadastralRecord,
      cadastral_card: cadastralCard,
      patent_folio: folio,
      patent_volume: volume,
      patent_quarter: quarter,
      patent_date: date,
      patent_protocol: protocol,
      use_id: Number(use),
      property_type: propertyType,
      land_area: landArea,
      construction_area: constructionArea,
      patent_coor_north: north,
      patent_coor_south: south,
      patent_coor_east: east,
      patent_coor_west: west,
      parish_id: Number(parish),
      sector: sector,
      street: street,
      home: home,
      number: number,
      resident_in_id: Number(resident),
      lat: lat,
      lng: lon,
      expedient_ids: expedients,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await fetchData(`${url}/website/patent/property/write`, {
        token,
      });

      if (response.status) {
        router.push("/page/patent/patentProperty");
        setIsLoading(false);
      } else {
        console.log(response.error);
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  if (!townhallData) {
    return <LoadingOverlay />;
  }
  return (
    <>
      <form onSubmit={writeSubmit}>
        <div className="flex flex-col items-center justify-center">
          {isLoading && <Carga />}
          <div className="overflow-hidden relative  ">
            <div className="flex flex-col items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20">
                <NameTaxpayer data={taxpayerSession} />
                <div className=" bg-gray-100 container shadow-lg rounded-lg p-1 m-4 w-[20rem] sm:w-[80rem] md:w-[80rem]">
                  <div className=" flex  mt-2 sm:mt-5 md:mt-5 mb items-center mx-2 sm:mx-4 md:mx-20 ">
                    <a href="/page/patent/patentProperty">
                      <div className="icono-grande mr-2 sm:mr-4 md:mr-8">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer w-6 h-6 sm:w-10 sm:h-10 md:w-10 md:h-10"
                        />
                      </div>
                    </a>
                    <div className="w-14 h-10 sm:w-14 sm:h-10  md:w-20 md:h-20  ">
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
                      Inmuebles Urbanos y Peri Urbanos {code}
                    </h1>
                  </div>
                  <div
                    id="current1"
                    className={currentStep === 1 ? "visible " : "hidden"}
                  >
                    <div className="border-t-2 mb-2"></div>
                    <div className="grid grid-cols-12 gap-4 items-center mx-4 md:mx-10 mb-2">
                      <div className="col-span-12 md:col-span-4 flex justify-start space-x-4 mb-4 md:mb-0">
                        <div>
                          <span
                            className="text-white text-xs py-0 px-1.5 rounded-full mr-2  "
                            style={{
                              backgroundColor: getColorForState(statePro),
                            }}
                          >
                            {statePro in states &&
                              states[statePro as keyof typeof states]}{" "}
                          </span>
                          <span
                            className="text-white text-xs py-0 px-1.5 rounded-full  "
                            style={{
                              backgroundColor: getColorForState(conditionPP),
                            }}
                          >
                            {conditionPP in condition &&
                              condition[conditionPP as keyof typeof condition]}
                          </span>
                        </div>
                      </div>

                      <div className="col-span-12 md:col-span-4   hidden md:block sm:block justify-center mb-4 md:mb-0 text-xs sm:text-2xl md:text-2xl text-slate-600 font-montserrat">
                        Datos Generales
                      </div>

                      <div className="col-span-12 -mt-20 sm:-mt-0 md:-mt-0 md:col-span-4 flex justify-end space-x-2 ">
                        <>
                          <button
                            hidden={isEditing}
                            type="button"
                            className="justify-center py-1 mr-2 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg "
                            onClick={() => {
                              setIsEditing(true);
                            }}
                          >
                            <p className="flex-1 justify-center text-xs sm:text-base md:text-base">
                              <b>EDITAR</b>
                            </p>
                          </button>
                          <button
                            hidden={!isEditing}
                            type="button"
                            className="justify-center py-1 px-1 sm:mr-2 md:mr-2 -mr-2 border-red-700 border-2 text-red-700 hover:bg-red-700 hover:text-white font-montserrat rounded-lg "
                            onClick={() => {
                              setIsEditing(false);
                              location.reload();
                            }}
                          >
                            <p className="flex-1 justify-center text-xs sm:text-base md:text-base">
                              <b>CANCELAR</b>
                            </p>
                          </button>
                          {/* {statePV !== "draft" && (
                            <>
                              <button
                                onClick={() => handleDownloadPdf()}
                                className="justify-center py-1 mr-2 px-2 border-blue-400  border-2 hover:bg-blue-400 hover:text-white text-blue-400 font-montserrat rounded-lg "
                                type="button"
                              >
                                <b>IMPRIMIR</b>
                              </button>
                            </>
                          )} */}
                        </>
                      </div>
                      <div className="col-span-12 md:col-span-4 flex md:hidden sm:hidden justify-center mb-0 -mt-10 md:mb-0 text-xs sm:text-2xl md:text-2xl text-slate-600 font-montserrat">
                        Datos Generales
                      </div>
                    </div>
                    <div className="border-t-2"></div>
                    <br />
                    <div className="mx-2 sm:mx-28 md:mx-28">
                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Contribuyente
                          </label>
                        </div>
                        <div className="w-2/3">
                          <label
                            className={`w-full text-xs sm:text-2xl md:text-2xl pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900`}
                          >
                            {name}
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Posee Ficha Catastral?
                          </label>
                        </div>
                        <div className="w-2/3">
                          <select
                            className="w-full text-xs sm:text-2xl md:text-2xl colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                            name="cadastral_record"
                            value={cadastralRecord}
                            onChange={handleCadastralRecordChange}
                            disabled={!isEditing}
                          >
                            <option value="" disabled>
                              Seleccione
                            </option>
                            <option value="has">Posee</option>
                            <option value="does not have">No Posee</option>
                          </select>
                        </div>
                      </div>

                      {cadastralRecordError && (
                        <p className="text-red-600 mb-4 flex justify-center ml-44">
                          {cadastralRecordError}
                        </p>
                      )}

                      {cadastralRecord === "has" && (
                        <>
                          {renderInput({
                            label: "Ficha Catastral",
                            name: "cadastral_card",
                            value: cadastralCard,
                            onChange: handleCadastralCardChange,
                            readOnly: false,
                            type: "text",
                            uppercase: true,
                            placeholder: "Ej. 474TRQ",
                            disabled: !isEditing,
                            error: cadastralCardError,
                          })}
                        </>
                      )}

                      {renderInput({
                        label: "Folio",
                        name: "patent_folio",
                        value: folio,
                        onChange: handleFolioChange,
                        readOnly: false,
                        type: "text",
                        uppercase: true,
                        disabled: !isEditing,
                        error: folioError,
                      })}

                      {renderInput({
                        label: "Tomo",
                        name: "patent_volume",
                        value: volume,
                        onChange: handleVolumeChange,
                        readOnly: false,
                        type: "text",
                        uppercase: true,
                        disabled: !isEditing,
                        error: volumeError,
                      })}

                      {renderInput({
                        label: "Trimestre",
                        name: "patent_quarter",
                        value: quarter,
                        onChange: handleQuarterChange,
                        readOnly: false,
                        type: "text",
                        uppercase: true,
                        disabled: !isEditing,
                        error: quarterError,
                      })}

                      {renderInput({
                        label: "Fecha",
                        name: "patent_date",
                        value: date,
                        onChange: (e) => {
                          const selectedDate = new Date(e.target.value);
                          const today = new Date();

                          // Verificar si la fecha seleccionada es igual o menor a hoy
                          if (selectedDate <= today) {
                            handleDateChange(e);
                          } else {
                            // Si la fecha es mayor a hoy, resetear el valor al valor actual
                            setDateError(
                              "Por favor, ingrese una fecha igual o menor a la del día de hoy."
                            );

                            handleDateChange({
                              ...e,
                              target: { ...e.target, value: date },
                            });
                          }
                        },
                        onKeyDown: (e) => {
                          e.preventDefault(); // Bloquea cualquier entrada manual
                        },
                        onBlur: handleDateChange,
                        readOnly: false,
                        type: "date",
                        uppercase: false,
                        required: true,
                        error: dateError,
                        disabled: !isEditing,
                      })}

                      {renderInput({
                        label: "Protocolo",
                        name: "patent_protocol",
                        value: protocol,
                        onChange: handleProtocolChange,
                        readOnly: false,
                        type: "text",
                        uppercase: true,
                        error: protocolError,
                        disabled: !isEditing,
                      })}

                      {renderSelect({
                        label: "Uso de propiedad",
                        name: "use_id",
                        value: use,
                        onChange: handleUseChange,
                        options: uses,
                        required: true,
                        error: useError,
                        disabled: !isEditing,
                      })}

                      {useError && (
                        <p className="text-red-600 mb-4 flex justify-center ml-44">
                          {useError}
                        </p>
                      )}

                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Tipo de Propiedad
                          </label>
                        </div>
                        <div className="w-2/3">
                          <select
                            className="w-full text-xs sm:text-2xl md:text-2xl colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                            name="property_type"
                            value={propertyType}
                            onChange={handlePropertyTypeChange}
                            disabled={!isEditing}
                          >
                            <option value="" disabled>
                              Seleccione
                            </option>
                            <option value="public">Público</option>
                            <option value="private">Privado</option>
                          </select>
                        </div>
                      </div>

                      {propertyTypeError && (
                        <p className="text-red-600 mb-4 flex justify-center ml-44">
                          {propertyTypeError}
                        </p>
                      )}

                      {renderInput({
                        label: "Área del terreno en m²",
                        name: "land_area",
                        value: landArea,
                        onChange: handleLandAreaChange,
                        onBlur: handleLandAreaBlur,
                        readOnly: false,
                        type: "text",
                        disabled: !isEditing,
                        error: landAreaError,
                      })}

                      {renderInput({
                        label: "Área de construcción m²",
                        name: "construction_area",
                        value: constructionArea,
                        onChange: handleConstructionAreaChange,
                        onBlur: handleConstructionAreaBlur,
                        readOnly: false,
                        type: "text",
                        error: constructionAreaError,
                        disabled: !isEditing,
                      })}
                    </div>
                  </div>

                  <div
                    id="current2"
                    className={currentStep === 2 ? "visible " : "hidden"}
                  >
                    <div className="border-t-2 mt-3 pt-5"></div>

                    <div className="mx-2 sm:mx-28 md:mx-28">
                      {renderInput({
                        label: "Norte",
                        name: "patent_coor_north",
                        value: north,
                        onChange: handleNorthChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        error: northError,
                        disabled: !isEditing,
                      })}

                      {renderInput({
                        label: "Sur",
                        name: "patent_coor_south",
                        value: south,
                        onChange: handleSouthChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        error: southError,
                        disabled: !isEditing,
                      })}

                      {renderInput({
                        label: "Este",
                        name: "patent_coor_east",
                        value: east,
                        onChange: handleEastChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        error: eastError,
                        disabled: !isEditing,
                      })}

                      {renderInput({
                        label: "Oeste",
                        name: "patent_coor_west",
                        value: west,
                        onChange: handleWestChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        error: westError,
                        disabled: !isEditing,
                      })}

                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Estado
                          </label>
                        </div>
                        <div className="w-2/3">
                          <label
                            className={`w-full text-xs sm:text-2xl md:text-2xl pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900`}
                          >
                            {townhallData.state}
                          </label>
                        </div>
                      </div>
                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            Municipio
                          </label>
                        </div>
                        <div className="w-2/3">
                          <label
                            className={`w-full text-xs sm:text-2xl md:text-2xl pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900`}
                          >
                            {townhallData.municipality}
                          </label>
                        </div>
                      </div>
                      {renderSelect({
                        label: "Parroquia",
                        name: "parish",
                        value: parish,
                        onChange: handleParishesChange,
                        options: parishes,
                        required: true,
                        error: parishError,
                        disabled: !isEditing,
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
                        error: sectorError,
                        disabled: !isEditing,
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
                        error: streetError,
                        disabled: !isEditing,
                      })}

                      {renderInput({
                        label: "Número",
                        name: "number",
                        value: number,
                        onChange: handleNumberChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        error: numberError,
                        disabled: !isEditing,
                      })}

                      {renderSelect({
                        label: "Tipo de Inmueble",
                        name: "resident_in_id",
                        value: resident,
                        onChange: handleResidentChange,
                        options: residents,
                        required: true,
                        error: residentError,
                        disabled: !isEditing,
                      })}

                      {renderInput({
                        label: "Punto de Referencia",
                        name: "home",
                        value: home,
                        onChange: handleHomeChange,
                        readOnly: false,
                        type: "text",
                        uppercase: false,
                        required: true,
                        error: homeError,
                        disabled: !isEditing,
                      })}
                    </div>
                  </div>

                  <div
                    id="current2"
                    className={currentStep === 3 ? "visible " : "hidden"}
                  >
                    <div className="mx-2 sm:mx-28 md:mx-28">
                      <div className="border-t-2 mt-3 pt-3"></div>
                      <h1 className="font-bold text-xs sm:text-2xl md:text-2xl text-center text-blue-900 opacity-80 ml-8">
                        Requisitos
                      </h1>
                      <div className="border-t-2 mt-3 pt-5"></div>
                    </div>
                    <div className="container mx-auto px-4 py-8">
                      {requirements.map((requirement, index) => (
                        <div
                          key={requirement.requirement_id}
                          className="flex flex-col mb-8 border-2 p-4 rounded-lg border-gray-200 bg-slate-200 text-blue-900 shadow-2xl shadow-gray-300"
                          id={`expedient-#${requirement.requirement_id}`}
                        >
                          {/* Nombre del requisito */}
                          <div className="mb-4">
                            <h3 className="text-blue-900 font-bold text-xs sm:text-xl md:text-xl">
                              {requirement.name}
                            </h3>
                          </div>

                          {/* Inputs en una fila */}
                          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                            {/* Input Número */}
                            <div className="flex flex-col items-center">
                              <label
                                htmlFor={`data-name-${requirement.requirement_id}`}
                                className="text-blue-900 text-base mb-2 text-center"
                              >
                                Número
                              </label>
                              <input
                                type="text"
                                id={`data-name-${requirement.requirement_id}`}
                                name="number"
                                className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 ${
                                  requirement.have
                                    ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                    : "text-blue-900"
                                }`}
                                value={requirement.number || ""}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  // Solo permite números enteros

                                  handleInputChange(
                                    e,
                                    requirement.requirement_id
                                  );
                                }}
                                disabled={requirement.have || !isEditing}
                              />
                            </div>

                            {/* Input Fecha de Expedición */}
                            {requirement.expedition_date && (
                              <div className="flex flex-col items-center">
                                <label
                                  htmlFor={`data-date-expedition-${requirement.requirement_id}`}
                                  className="text-blue-900 text-sm mb-2 text-center"
                                >
                                  Fecha de Expedición
                                </label>
                                <input
                                  type="date"
                                  id={`data-date-expedition-${requirement.requirement_id}`}
                                  name="date_expedition"
                                  className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 ${
                                    requirement.have
                                      ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                      : "text-blue-900"
                                  }`}
                                  value={requirement.date_expedition || ""}
                                  onChange={(e) => {
                                    const today = new Date()
                                      .toISOString()
                                      .split("T")[0];
                                    const minDate = new Date("1930-01-01")
                                      .toISOString()
                                      .split("T")[0];

                                    if (!e.target.value.trim()) {
                                      alert("Debe seleccionar una fecha.");
                                    } else if (e.target.value < minDate) {
                                      alert(
                                        "La fecha de expedición no puede ser menor al año 1930."
                                      );
                                      e.target.value = ""; // Resetear el valor
                                    } else if (e.target.value > today) {
                                      alert(
                                        "La fecha de expedición no puede ser menor al día de hoy."
                                      );
                                      e.target.value = ""; // Resetear el valor
                                    } else {
                                      handleInputChange(
                                        e,
                                        requirement.requirement_id
                                      );
                                    }
                                  }}
                                  disabled={requirement.have || !isEditing}
                                />
                              </div>
                            )}

                            {/* Input Fecha de Expiración */}
                            {requirement.expiration_date && (
                              <div className="flex flex-col items-center">
                                <label
                                  htmlFor={`data-date-expiration-${requirement.requirement_id}`}
                                  className="text-blue-900 text-sm mb-2 text-center"
                                >
                                  Fecha de Expiración
                                </label>
                                <input
                                  type="date"
                                  id={`data-date-expiration-${requirement.requirement_id}`}
                                  name="date_expiration"
                                  className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 ${
                                    requirement.have
                                      ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                      : "text-blue-900"
                                  }`}
                                  value={requirement.date_expiration || ""}
                                  onChange={(e) => {
                                    const today = new Date()
                                      .toISOString()
                                      .split("T")[0];
                                    if (e.target.value < today) {
                                      alert(
                                        "La fecha de expiración no puede ser menor al día de hoy."
                                      );
                                    } else {
                                      handleInputChange(
                                        e,
                                        requirement.requirement_id
                                      );
                                    }
                                  }}
                                  disabled={requirement.have || !isEditing}
                                />
                              </div>
                            )}

                            {/* Input Imagen */}
                            <div className="flex flex-col items-center">
                              <label
                                htmlFor={`data-image-${requirement.requirement_id}`}
                                className="text-blue-900 text-base mb-2 text-center"
                              >
                                Imagen
                              </label>
                              <label
                                htmlFor={`file-input-${requirement.requirement_id}`}
                                className="relative cursor-pointer"
                              >
                                <input
                                  type="file"
                                  id={`file-input-${requirement.requirement_id}`}
                                  name="file"
                                  onChange={(event) =>
                                    handleFileReqChange(
                                      event,
                                      requirement.requirement_id
                                    )
                                  }
                                  disabled={requirement.have || !isEditing}
                                  className="hidden"
                                />
                                <div className="flex items-center justify-center w-full">
                                  <div
                                    className={`flex items-center justify-center text-center px-4 py-2 ${
                                      requirement.have
                                        ? "bg-orange-400 bg-opacity-30 rounded-lg"
                                        : " bg-red-500 rounded-lg shadow-md hover:bg-orange-400 transition duration-300"
                                    }`}
                                  >
                                    <span className="text-sm text-white text-truncate">
                                      {requirement.file
                                        ? requirement.file.name
                                        : "Subir Archivo"}
                                    </span>
                                  </div>
                                </div>
                              </label>
                            </div>

                            {/* Checkbox Lo Tengo */}
                            <div className="flex flex-col items-center">
                              <label
                                htmlFor={`data-have-${requirement.requirement_id}`}
                                className="text-blue-900 text-base mb-2 text-center"
                              >
                                Lo Tengo
                              </label>
                              <label className="flex items-center switch">
                                <input
                                  type="checkbox"
                                  id={`data-have-${requirement.requirement_id}`}
                                  name="have"
                                  checked={requirement.have || false}
                                  disabled={!isEditing}
                                  onChange={(e) =>
                                    handleInputChange(
                                      e,
                                      requirement.requirement_id
                                    )
                                  }
                                />
                                <span className="slider"></span>
                              </label>
                            </div>
                          </div>
                          <p
                            id={`error-file-${requirement.requirement_id}`}
                            className="text-red-600  flex justify-center"
                          ></p>
                        </div>
                      ))}
                      {errorExpedients && (
                        <p className="text-red-600 mb-4 flex justify-center ml-36">
                          {errorExpedients}
                        </p>
                      )}
                    </div>
                  </div>

                  <div
                    id="current2"
                    className={currentStep === 4 ? "visible " : "hidden"}
                  >
                    <div className="mx-2 sm:mx-28 md:mx-28">
                      <h1 className="font-bold text-xs sm:text-2xl md:text-2xl text-center text-blue-900 opacity-80 sm:ml-8 md:ml-8 ">
                        Ubicación
                      </h1>
                      <div className="border-t border-gray-300 mt-3 pt-5"></div>

                      <MyMap
                        onLocationChange={handleLocationChange}
                        initialLat={0}
                        initialLon={0}
                      />
                    </div>
                  </div>

                  {isOpen && (
                    <Modal
                      isVisible={showModal}
                      onClose={() => setShowModal(false)}
                    />
                  )}
                </div>
                {currentStep === 1 && (
                  <div className="flex justify-end my-2 mr-4">
                    <button
                      type="button"
                      className="mt-2 mb-10 justify-end py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                      onClick={() => {
                        // Validate cadastral record selection
                        if (cadastralRecord === "") {
                          setCadastralRecordError(
                            "Debe seleccionar si posee una ficha catastral."
                          );
                          return;
                        } else {
                          setCadastralRecordError("");
                        }

                        // Validate cadastral card (only if user has a cadastral record)
                        if (cadastralRecord === "has" && !cadastralCard) {
                          setCadastralCardError(
                            "Debe ingresar la ficha catastral."
                          );
                          return;
                        } else {
                          setCadastralCardError("");
                        }

                        // Validate folio, volume, quarter, and protocol (all uppercase)
                        if (!folio) {
                          setFolioError("Debe ingresar un folio.");
                          return;
                        } else {
                          setFolioError("");
                        }

                        if (!volume) {
                          setVolumeError("Debe ingresar un tomo.");
                          return;
                        } else {
                          setVolumeError("");
                        }

                        if (!quarter) {
                          setQuarterError("Debe ingresar un trimestre.");
                          return;
                        } else {
                          setQuarterError("");
                        }

                        if (!date) {
                          setDateError("Debe ingresar una fecha.");
                          return;
                        } else {
                          setDateError("");
                        }

                        if (!protocol) {
                          setProtocolError("Debe ingresar un protocolo.");
                          return;
                        } else {
                          setProtocolError("");
                        }

                        if (use === "") {
                          setUseError(
                            "Debe seleccionar el uso de la propiedad."
                          );
                          return;
                        } else {
                          setUseError("");
                        }

                        // Validate property type selection
                        if (propertyType === "") {
                          setPropertyTypeError(
                            "Debe seleccionar el tipo de propiedad."
                          );
                          return;
                        } else {
                          setPropertyTypeError("");
                        }
                        // Validate land area (string → number)
                        const landAreaNumber = Number(landArea); // convierte el string a number
                        if (
                          !landArea ||
                          isNaN(landAreaNumber) ||
                          landAreaNumber <= 0
                        ) {
                          setLandAreaError(
                            "Debe ingresar un área de terreno válida (número positivo)."
                          );
                          return;
                        } else {
                          setLandAreaError("");
                        }

                        // Validate construction area (string → number)
                        const constructionAreaNumber = Number(constructionArea);
                        if (
                          !constructionArea ||
                          isNaN(constructionAreaNumber) ||
                          constructionAreaNumber <= 0
                        ) {
                          setConstructionAreaError(
                            "Debe ingresar un área de construcción válida (número positivo)."
                          );
                          return;
                        } else {
                          setConstructionAreaError("");
                        }

                        handleNext();
                      }}
                    >
                      <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                        <b>SIGUIENTE</b>
                      </p>
                    </button>
                  </div>
                )}
                {currentStep == 2 && (
                  <div className="flex  justify-between mb-10">
                    <div className="flex justify-end my-2 ml-4">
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
                    <div className="flex  justify-center ">
                      <div className="flex justify-start my-2 mr-4">
                        <button
                          type="button"
                          className="mt-2 mr-0  md:mr-0 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            if (!north) {
                              setNorthError(
                                "Debe ingresar un valor para Norte."
                              );
                              return;
                            }
                            setNorthError("");

                            if (!south) {
                              setSouthError("Debe ingresar un valor para Sur.");
                              return;
                            }
                            setSouthError("");

                            if (!east) {
                              setEastError("Debe ingresar un valor para Este.");
                              return;
                            }
                            setEastError("");

                            if (!west) {
                              setWestError(
                                "Debe ingresar un valor para Oeste."
                              );
                              return;
                            }
                            setWestError("");

                            if (!parish) {
                              setParishError("Debe seleccionar una parroquia.");
                              return;
                            }
                            setParishError("");
                            if (!sector) {
                              setSectorError("Debe ingresar un sector.");
                              return;
                            }
                            setSectorError("");

                            if (!street) {
                              setStreetError(
                                "Debe ingresar una calle o avenida."
                              );
                              return;
                            }
                            setStreetError("");

                            if (!number) {
                              setNumberError("Debe ingresar un número.");
                              return;
                            }
                            setNumberError("");

                            if (!resident) {
                              setResidentError(
                                "Debe seleccionar un tipo de inmueble."
                              );
                              return;
                            }
                            setResidentError("");

                            if (!home) {
                              setHomeError(
                                "Debe ingresar un punto de referencia."
                              );
                              return;
                            }
                            setHomeError("");

                            searchRequeriments();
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
                {currentStep == 3 && (
                  <div className="flex justify-between mb-10">
                    <div className="flex justify-end my-2 ml-4">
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
                    <div className="flex  justify-center ">
                      <div className="flex justify-start my-2 mr-4">
                        <button
                          type="button"
                          className="mt-2 mr-0  md:mr-0 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            if (!validateRequirements()) {
                              // Detener el proceso si la validación falla
                              setErrorExpedients(
                                "Se deben llenar todos los datos de los requisitos que posea."
                              );
                              return;
                            }
                            const isValidFileSize = validateSizeFiles(requirements)
                            if (isValidFileSize) {
                              setErrorExpedients("El tamaño total de los archivos adjuntos en los requisitos excede el límite máximo de 7 MB")
                              return
                            }
                            // Continuar con el proceso si la validación fue exitosa
                            setErrorExpedients("");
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
                  <div className="flex  justify-between mb-5">
                    <div className="flex justify-end my-2 ml-4">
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
                    <div className="flex  justify-center ">
                      <div className="flex justify-start my-2 mr-4">
                        {isEditing && (
                          <button
                            type="button"
                            className="mt-2 mr-0  md:mr-0 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                            onClick={(event) => {
                              event.preventDefault();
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
        </div>
      </form>
      <FooterEn />
    </>
  );
}
