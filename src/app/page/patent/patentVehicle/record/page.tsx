"use client";
import React, {
  useState,
  useEffect,
  ChangeEvent,
  FormEvent,
  useCallback,
  useContext,
} from "react";
import FooterEn from "@/app/components/Footer/FooterEn";
import Modal from "@/app/components/Modal/Modal";
import ModalCalculateDeclared from "@/app/components/Modal/PatenVehicle/modalCalculateDeclared";
import ModalValidate from "@/app/components/Modal/ModalValidate";
import axios from "axios";
import { useSession, signIn } from "next-auth/react";
import jwt from "jsonwebtoken";
import { useRouter } from "next/navigation";
import { CircularProgressbar } from "react-circular-progressbar";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import "flowbite";
import LoadingOverlay from "@/app/components/Loader";
import "react-circular-progressbar/dist/styles.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import Carga from "@/app/components/Carga";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import ModalSearchOwner from "@/app/components/Modal/PatenVehicle/modalSearchOwner";
import { GlobalContext } from "@/app/context/GlobalContext";
import SimpleTable from "@/app/components/Table/SimpleTable";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import { validateSizeFiles } from "@/utils/file_utils";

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

const states = {
  draft: "Borrador",
  declared_valid: "Declaración Válida",
  valid: "Vigente",
  defeated: "Vencida",
  cancel: "Cancelar",
  exonerated: "Exonerado",
  disabled: "Deshabilitado",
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
  return stateColors[state] || "#3cb521";
};

type Fetch = {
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
  history_id?: number;
}

interface InvoiceLine {
  id: number;
  invoice_number: string;
  date_invoice: string;
  date_due_invoice: string;
  invoice_amount_total: Number;
  state_invoice: string;
}

const columns_invoice = [
  // {label: "ID", key: "id",},
  { label: "Número", key: "invoice_number" },
  { label: "Fecha del recibo", key: "date_invoice" },
  { label: "Fecha de Vecimiento", key: "date_due_invoice" },
  { label: "Total", key: "invoice_amount_total" },
  { label: "Estatus", key: "state_invoice" },
];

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
    return null;
  }
};

interface dataCalculate {
  service_cost_name: string;
  total_service_cost: string;
  cost_ucd: string;
  period: string;
}

interface StateColors {
  [key: string]: string;
}

export default function RecordPatentVehicle() {
  useDocumentTitle("Vehículos");

  const [isOpen, setIsOpen] = useState(true);
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const { state, dispatch } = useContext(GlobalContext);

  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [validateModal, setValidateModal] = useState(false);
  const [conditionPV, setConditionPV] = useState("");
  const [name, setName] = useState("");

  const [placaError, setPlacaError] = useState("");
  const [serialError, setSerialError] = useState("");
  const [modeloError, setModeloError] = useState("");
  const [colorError, setColorError] = useState("");
  const [tipoError, setTipoError] = useState("");
  const [servicioError, setServicioError] = useState("");
  const [brandError, setBrandError] = useState("");
  const [yearError, setYearError] = useState("");
  const [classVehicleError, setClassVehicleError] = useState("");
  const [taxpayer_create, setTaxpayerCreate] = useState("");
  const [tax_id, setTaxID] = useState("");
  const [rif_owner, setRifOwner] = useState("");
  const [color_vehicle, setColorVehicle] = useState("");
  const [fileError, setFileError] = useState("");
  const [owner_vehicle, setOwnerVehicle] = useState(true);
  const [paramOwnerVehicle, setParamOwnerVehicle] = useState(false);
  const [checker_has_owner, setCheckerHasOwner] = useState(true);
  const [circulation_card, setCirculationCard] = useState<File | null>(null);
  const totalSteps = 2;
  const steps: any = 2;
  const [currentStep, setCurrentStep] = useState(1);

  const [serial, setSerial] = useState("");
  const [placa, setPlaca] = useState("");
  const [modelo, setModelo] = useState("");
  const [tipo, setTipo] = useState("");
  const [servicio, setServicio] = useState("");
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [dataCalculate, setDataCalculate] = useState<dataCalculate | null>(
    null
  );
  const [errorExpedients, setErrorExpedients] = useState("");
  const [errorMessages, setErrorMessages] = useState("");
  const [code, setCode] = useState("");
  const [showModalOwnerSearch, setShowModalOwnerSearch] = useState(false);
  const [statePV, setStatePV] = useState<string>("");
  const [showEdit, setShowEdit] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [recordInvoice, setRecordInvoice] = useState<InvoiceLine[] | null>(
    null
  );

  const [cardConfig, setCardConfig] = useState("");

  const convertArrayBufferToBase64 = (arrayBuffer: ArrayBuffer | null) => {
    if (arrayBuffer === null) return null;

    const base64String = Buffer.from(arrayBuffer).toString("base64");

    return base64String;
  };

  const [brand, setBrand] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [brands, setBrands] = useState<Fetch[]>([]);
  const [classVehicle, setClassVehicle] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [classVehicles, setClassVehicles] = useState<Fetch[]>([]);
  const [year, setYear] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [years, setYears] = useState<Fetch[]>([]);

  // const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   setName(event.target.value);
  // };

  const handleNext = async () => {
    const FormOne = document.getElementById("current1");
    const FormTwo = document.getElementById("current2");
    // Si currentStep es 1, muestra current1 y oculta current2
    if (currentStep === 1) {
      // Muestra current1 y oculta current2
      if (FormOne) {
        FormOne.style.display = "none"; // Asegúrate de que current1 esté visible
      }
      if (FormTwo) {
        FormTwo.style.display = "block";
      }

      setCurrentStep(currentStep + 1);
    } else if (currentStep === 2) {
      if (FormOne) {
        FormOne.style.display = "none"; // Asegúrate de que current1 esté visible
      }
      if (FormTwo) {
        FormTwo.style.display = "none";
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    const FormOne = document.getElementById("current1");
    const FormTwo = document.getElementById("current2");

    // Verifica si currentStep es mayor que 1 para asegurar que haya avanzado al menos un paso
    if (currentStep > 1) {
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
        default:
      }
      setCurrentStep(currentStep - 1); // Retrocede al paso anterior
    }
  };

  const searchRequeriments = async () => {
    if (cardConfig === "True") {
      if (!circulation_card) {
        setErrorMessages("Debe Adjuntar un carnet de circulación");
        return;
      }
    }
    if (!placa) {
      setErrorMessages("Debe cargar una placa");
      return;
    }
    if (!serial) {
      setErrorMessages("Debe cargar un serial de carroceria");
      return;
    }
    if (!classVehicle) {
      setErrorMessages("Debe seleccionar una Clase de vehiculo");
      return;
    }
    if (!year) {
      setErrorMessages("Debe seleccionar un año");
      return;
    }
    if (!brand) {
      setErrorMessages("Debe seleccionar una marca");
      return;
    }
    if (!modelo) {
      setErrorMessages("Debe cargar un modelo");
      return;
    }
    if (!color_vehicle) {
      setErrorMessages("Debe cargar el color del vehiculo");
      return;
    }
    if (!tipo) {
      setErrorMessages("Debe seleccionar un tipo de vehiculo");
      return;
    }
    if (!servicio) {
      setErrorMessages("Debe seleccionar un tipo de servicio");
      return;
    }
    setErrorMessages("");
    const storedRecord = getFromLocalStorage(`patentVehicle`);
    const data = {
      class_vehicle_id: classVehicle,
      patentId: Number(storedRecord),
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result: any = await fetchData(
      `${url}/website/patent/vehicle/consult/requierement`,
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
  };

  // Función para manejar cambios en los inputs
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
        if (file.size > 8000000) {
          errorFile.innerText = "Los archivos PDF no pueden pesar mas de 8 MB";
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

  //  const validateRequirements = () => {
  //    for (let requirement of requirements) {
  //      // Si el campo "have" es falso, validar los otros campos
  //      if (!requirement.have) {
  //        if (
  //          !requirement.number ||
  //          !requirement.date_expedition ||
  //          !requirement.date_expiration ||
  //          !requirement.file
  //        ) {
  //          // Si alguno de los campos está vacío, retorna para evitar la ejecución
  //          return false;
  //        }
  //      }
  //    }
  //    // Si todos los requerimientos cumplen las validaciones, continuar el proceso
  //    return true;
  //  };

  const handlePlacaChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setPlaca(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setPlacaError("");
    }
  };

  const handleSerialChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setSerial(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setSerialError("");
    }
  };

  const handleColorChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setColorVehicle(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setColorError("");
    }
  };

  const handleModeloChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setModelo(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setModeloError("");
    }
  };

  const handleBrandChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setBrand(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setBrandError("");
    }
  };

  const handleClassChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setClassVehicle(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setClassVehicleError("");
    }
  };

  const handleYearChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setYear(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setYearError("");
    }
  };
  const handleTipoChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setTipo(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setTipoError("");
    }
  };
  const handleServicioChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setServicio(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setServicioError("");
    }
  };

  // const handleOwnerVehicleChange = (event: ChangeEvent<HTMLSelectElement>) => {
  //   const valor = event.target.value;
  //   setServicio(valor);

  //   // Si el usuario comienza a escribir, se limpia el mensaje de error
  //   if (valor.trim()) {
  //     setServicioError("");
  //   }
  // };

  function getModalOwnerSearch() {
    setShowModalOwnerSearch(true);
  }

  const handleUpdateDocument = async (data: any) => {
    setOwnerVehicle(data.checkbox_status);
    if (data.checkbox_status == false) {
      setTaxpayerCreate(data.name);
      setRifOwner(data.rif);
    } else {
      const fetchTaxpayer = async () => {
        const data = {
          taxpayer_id: session.user.taxpayer_id,
          taxpayer_session: session.user.taxpayer_session,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/profile`, { token });
        if (result) {
          setTaxpayerCreate(result.taxpayer_session.name);
          setRifOwner(result.taxpayer_session.rif);
        }
      };
      fetchTaxpayer();
      handleOwnerVehicleChange();
    }
  };
  const handleOwnerVehicleChange = async () => {
    if (owner_vehicle == true) {
      getModalOwnerSearch();
    } else {
      const fetchTaxpayer = async () => {
        const data = {
          taxpayer_id: session.user.taxpayer_id,
          taxpayer_session: session.user.taxpayer_session,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/profile`, { token });
        if (result) {
          setTaxpayerCreate(result.taxpayer_session.name);
          setRifOwner(result.taxpayer_session.rif);
        }
      };
      fetchTaxpayer();
    }
  };

  const handleModal = () => {
    setShowModal(!showModal);
  };

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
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
            setTaxpayerCreate(result.taxpayer_session.name);
            setTaxID(result.taxpayer_session.id);
            setRifOwner(result.taxpayer_session.rif);
            setOwnerVehicle(true);
          }
        };
        fetchTaxpayer();
      }
    }
  }, [session, router, secretKey, url]);

  useEffect(() => {
    if (session?.user?.fullname) {
      setName(session.user.fullname);
    }
  }, [session]);

  useEffect(() => {
    const fetchDataVehicle = async () => {
      const result = await fetchData(`${url}/website/get/vehicle`, {});
      if (result) {
        setBrands(result.data.brand);
        setClassVehicles(result.data.class);
        setYears(result.data.year);
      }
    };
    const fetchConfigVehicle = async () => {
      const result = await fetchData(`${url}/website/get/config/vehicle`, {});
      if (result) {
        setCardConfig(result.circulation_card_required);
      }
    };
    fetchDataVehicle();
    fetchConfigVehicle();
  }, [url]);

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
        const historyId = requirement["history_id"];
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
            history_id: historyId,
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
            history_id: 0,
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
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);
    const expedientLost = await collectData();

    if (
      formData.get("owner_vehicle") == "on" ||
      formData.get("owner_vehicle") !== null
    ) {
      var owner_vehicle_bool = true;
    } else {
      var owner_vehicle_bool = false;
    }
    var circulation_card_binary = "";

    if (cardConfig === "True") {
      if (circulation_card) {
        circulation_card_binary = await convertFileToBase64(circulation_card);
      }
    }

    const storedRecord = getFromLocalStorage(`patentVehicle`);

    let taxpayerCreate: string = "";
    if (formData.get("taxpayer_create")) {
      taxpayerCreate = formData.get("taxpayer_create") as string;
    } else {
      taxpayerCreate = taxpayer_create;
    }
    let rifOwner: string = "";
    if (formData.get("rif_owner")) {
      rifOwner = formData.get("rif_owner") as string;
    } else {
      rifOwner = rif_owner;
    }

    let colorVar: string = "";
    if (formData.get("color")) {
      colorVar = formData.get("color") as string;
    } else {
      colorVar = color_vehicle;
    }

    const data = {
      patentId: storedRecord,
      usser_id: session.user.user_id,
      tax_id: session.user.taxpayer_session,
      taxpayer_create: String(taxpayer_create).toUpperCase(),
      year: year,
      tipo: tipo,
      service: servicio,
      license_plate: String(placa).toUpperCase(),
      body_serial: serial,
      brand_id: brand,
      model: modelo,
      class_vehicle_id: classVehicle,
      colors_vehicle: colorVar,
      owner_vehicle: owner_vehicle,
      rif_owner: rif_owner.toUpperCase(),
      filename: circulation_card?.name,
      circulation_type: circulation_card?.type,
      photo: circulation_card_binary,
      expedient_ids: expedientLost,
      cardConfig: cardConfig,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/write/patent/vehicle`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const res = await JSON.parse(response.data.result);
      if (res.status) {
        router.push("/page/patent/patentVehicle");
        setIsLoading(false);
      } else {
        console.log(res.error);
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };
  const isEditChange = async () => {
    setIsEditing(true);
    if (!checker_has_owner) {
      setShowEdit(true);
    }
  };
  const searchDataCalculate = async () => {
    const fetchTaxpayer = async () => {
      const data = {
        class_vehicle_id: classVehicle,
        license_plate: placa,
        body_serial: serial,
      };
      const token = jwt.sign(data, `${secretKey}`);
      const result = await fetchData(
        `${url}/website/vehicle/solvency/costeService`,
        { token }
      );
      if (result) {
        setDataCalculate(result.data);
      }
    };
    fetchTaxpayer();
  };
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
  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/patent/patentVehicle");
    } else {
      return state.value.id;
    }
  }, [state.value, router]);

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        const fetchVehicle = async () => {
          const storedRecord = getFromLocalStorage(`patentVehicle`);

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
                `${url}/website/record/patent/patentVehicle`,
                { token }
              );
              if (result) {
                saveRecordValues(result.vehicle);
              }
            } else if (storedRecord !== record_id) {
              const data = {
                patent_id: record_id,
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/record/patent/patentVehicle`,
                { token }
              );
              if (result) {
                saveRecordValues(result.vehicle);
                saveToLocalStorage(`patentVehicle`, record_id);
              }
            } else {
              const data = {
                patent_id: record_id,
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/record/patent/patentVehicle`,
                { token }
              );
              if (result) {
                saveRecordValues(result.vehicle);
                saveToLocalStorage(`patentVehicle`, record_id);
              }
            }
          } else {
            const data = {
              patent_id: getId(),
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(
              `${url}/website/record/patent/patentVehicle`,
              { token }
            );
            if (result) {
              saveRecordValues(result.vehicle);
              saveToLocalStorage(`patentVehicle`, getId());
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
            // setName(result.taxpayer_session.name);
          }
        };
        fetchTaxpayer();
        fetchVehicle();
      }
    }
  }, [session, router, url, secretKey]);

  const saveRecordValues = (result: any) => {
    setCode(result.code);
    setName(result.taxpayer);
    setOwnerVehicle(result.owner_vehicle);
    setParamOwnerVehicle(result.param_owner_vehicle);
    setTaxpayerCreate(result.owner_name);
    setRifOwner(result.owner_rif);
    setPlaca(result.license_plate);
    setSerial(result.serial);
    setClassVehicle(result.class);
    setYear(result.year);
    setBrand(result.brand);
    setModelo(result.model);
    setColorVehicle(result.color ? result.color : "");
    setTipo(result.type);
    setServicio(result.service);
    setStatePV(result.state);
    setCheckerHasOwner(result.checker_has_owner);
    
    // Corrección #213: Filtrar los recibos anulados ('cancel') para que solo se muestren abiertos y pagados
    if (result.record_invoice) {
      setRecordInvoice(result.record_invoice.filter((inv: any) => inv.state_invoice !== 'cancel' && inv.state_invoice !== 'Cancelado'));
    } else {
      setRecordInvoice(result.record_invoice);
    }
    
    setConditionPV(result.vehicle_condition);

    if (result.photo) {
      setCirculationCard(
        base64ToFile(result.photo, result.filename, result.filetype)
      );
    }
  };

  const handleDownloadPdf = () => {
    const data = {
      record_id: getFromLocalStorage(`patentVehicle`),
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

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <form onSubmit={writeSubmit}>
        {isLoading && <Carga />}
        <div className="flex flex-col justify-center items-center min-h-[calc(100vh-80px)] mb-4  sm:pt-5 md:pt-5">
          <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20">
            <NameTaxpayer data={taxpayerSession} />
            <div className="bg-gray-100 container shadow-lg rounded-lg p-1 m-4 w-[20rem] sm:w-[80rem] md:w-[95rem]">
              <div className="flex items-center">
                <div className=" flex  mt-2 sm:mt-10 md:mt-4 mb items-center mx-2 sm:mx-20 md:mx-20 ">
                  <a href="/page/patent/patentVehicle">
                    <div className="  icono-grande sm:mr-4 sm:mb-4 md:mr-4 md:mb-4 mr-2 -ml-1 sm:ml-10 md:-ml-10">
                      <FontAwesomeIcon
                        icon={faArrowLeftLong}
                        fontSize={30}
                        className="text-blue-900 cursor-pointer"
                      />
                    </div>
                  </a>
                  <div className="w-10 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20  sm:mb-4 md:mb-4 ">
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
                  <h1 className="font-bold sm:text-3xl md:text-3xl text-xs text-blue-900 opacity-80 sm:ml-8 md:ml-8 ml-2 mb-0 sm:mb-4 md:mb-4">
                    Vehículo {code}
                  </h1>
                </div>
              </div>

              <br />
              <div
                id="current1"
                className={currentStep === 1 ? "block" : "hidden"}
              >
                {/* Encabezado con estado y botones */}
                <div className="grid grid-cols-12 gap-4 items-center py-4 mx-0 md:mx-10 mb-6 border-y-2">
                  {/* Estado */}
                  <div className="col-span-12 md:col-span-4 flex justify-start space-x-4 mb-4 md:mb-0">
                    <div className="space-x-2">
                      <span
                        className="text-white text-xs py-0  px-2 rounded-full"
                        style={{ backgroundColor: getColorForState(statePV) }}
                      >
                        {statePV in states &&
                          states[statePV as keyof typeof states]}
                      </span>
                      <span
                        className="text-white text-xs py-0 px-1 rounded-full  "
                        style={{
                          backgroundColor: getColorForState(conditionPV),
                        }}
                      >
                        {conditionPV in condition &&
                          condition[conditionPV as keyof typeof condition]}
                      </span>
                    </div>
                  </div>

                  {/* Título */}
                  <div className="col-span-12 md:col-span-4   hidden md:block sm:block justify-center mb-4 md:mb-0 text-xs sm:text-2xl md:text-2xl sm:ml-56 md:ml-20 text-slate-600 font-montserrat">
                    Datos Generales
                  </div>

                  {/* Botones de acción */}

                  <div className="col-span-12 -mt-20 sm:-mt-48 md:-mt-0 md:col-span-4 flex justify-end space-x-2 ">
                    {!isEditing && (
                      <button
                        type="button"
                        className="py-1 sm:mr-2 sm:px-2  md:mr-2 md:px-2 -mr-1 px-1 border-2 border-lime-600 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg"
                        onClick={() => {
                          setIsEditing(true);
                          isEditChange();
                        }}
                      >
                        <p className="flex-1 justify-center text-xs sm:text-base md:text-base">
                          <b>EDITAR</b>
                        </p>
                      </button>
                    )}

                    {isEditing && (
                      <button
                        type="button"
                        className="py-1 sm:mr-2 sm:px-2  md:mr-2 md:px-2 -mr-1 px-0.5 border-2 border-red-700 text-red-700 hover:bg-red-700 hover:text-white font-montserrat rounded-lg"
                        onClick={() => {
                          isEditChange();
                          setShowEdit(false);
                          location.reload();
                        }}
                      >
                        <p className="flex-1 justify-center text-xs sm:text-base md:text-base">
                          <b>CANCELAR</b>
                        </p>
                      </button>
                    )}

                    {statePV !== "draft" &&
                      statePV !== "defeated" &&
                      statePV !== "cancel" && (
                        <button
                          onClick={handleDownloadPdf}
                          className="py-1 mr-2 px-1 sm:px-2 md:px-2 border-2 border-blue-400 hover:bg-blue-400 hover:text-white text-blue-400 font-montserrat rounded-lg"
                          type="button"
                        >
                          <b>IMPRIMIR</b>
                        </button>
                      )}
                  </div>
                  <div className="col-span-12 md:col-span-4 flex md:hidden sm:hidden justify-center mb-0 -mt-10 md:mb-0 text-xs sm:text-2xl md:text-2xl text-slate-600 font-montserrat">
                    Datos Generales
                  </div>
                </div>

                {/* Contenido principal - Dos columnas */}
                <div className="flex flex-col md:flex-row mx-2 sm:mx-28 md:mx-8 gap-8">
                  {/* Columna izquierda */}
                  <div className="w-full md:w-1/2">
                    {/* Sección del contribuyente */}
                    <div className="mb-6">
                      <div className="flex items-center mb-4">
                        <h3 className="md:text-2xl sm:text-sm text-xs text-slate-500 mr-8">
                          <b>Contribuyente</b>
                        </h3>
                        <span className="md:text-2xl sm:text-sm text-xs text-slate-500 font-semibold">
                          {name}
                        </span>
                      </div>

                      {/* Checkbox Es propietario */}
                      <div className="flex justify-between items-center mb-4">
                        <div className="w-1/2">
                          <label className="text-blue-900 sm:text-xl md:text-xl text-sm font-montserrat">
                            Es propietario:
                          </label>
                        </div>
                        <div className="w-2/3 text-left">
                          <label className="w-full switch">
                            <input
                              type="checkbox"
                              name="owner_vehicle"
                              checked={owner_vehicle || false}
                              onChange={(e) => {
                                const value = e.target.checked;
                                setOwnerVehicle(value);
                                handleOwnerVehicleChange();
                              }}
                              disabled={!showEdit}
                            />
                            <span className="sliderPayment"></span>
                          </label>
                        </div>
                      </div>

                      {/* Campos del propietario */}
                      {renderInput({
                        label: "Nombre del propietario",
                        name: "taxpayer_create",
                        value: taxpayer_create,
                        readOnly: true,
                        type: "text",
                        uppercase: true,
                        required: true,
                        disabled: !showEdit,
                      })}

                      {renderInput({
                        label: "Rif del propietario",
                        name: "rif_owner",
                        value: rif_owner,
                        readOnly: true,
                        type: "text",
                        uppercase: true,
                        required: true,
                        disabled: !showEdit,
                      })}

                      {/* Adjuntar carnet */}
                      <div className="flex justify-between mb-4">
                        <div className="w-1/2 text-left">
                          <label className="text-blue-900 sm:text-xl md:text-xl text-sm font-montserrat">
                            Adjuntar carnet de circulación
                          </label>
                        </div>
                        <div className="w-2/3 text-left">
                          <label className="cursor-pointer w-full">
                            <input
                              type="file"
                              name="file"
                              onChange={(event) => {
                                if (
                                  event.target.files &&
                                  event.target.files[0]
                                ) {
                                  const file = event.target.files[0];
                                  const validFileTypes = [
                                    "image/jpeg",
                                    "application/pdf",
                                  ];

                                  if (!validFileTypes.includes(file.type)) {
                                    setFileError(
                                      "Debe subir una imagen jpeg o archivo PDF"
                                    );
                                    return;
                                  }

                                  const maxSize =
                                    file.type === "image/jpeg"
                                      ? 3000000
                                      : 5000000;
                                  if (file.size > maxSize) {
                                    setFileError(
                                      file.type === "image/jpeg"
                                        ? "Las imagenes no pueden pesar mas de 3 MB"
                                        : "Los archivos PDF no pueden pesar mas de 5 MB"
                                    );
                                    return;
                                  }

                                  setFileError("");
                                  setCirculationCard(file);
                                }
                              }}
                              className="hidden"
                              disabled={!showEdit}
                            />
                            <div className="flex items-center w-full">
                              <div
                                className={`flex items-center text-center px-4 py-2 bg-red-500 rounded-lg shadow-md hover:bg-orange-400 transition duration-300 max-w-[140px] truncate`}
                              >
                                <span className="sm:text-sm md:text-sm text-xs text-white text-truncate max-w-[12px] truncate">
                                  {circulation_card
                                    ? circulation_card.name
                                    : "Subir Archivo"}
                                </span>
                              </div>
                            </div>
                          </label>
                        </div>
                      </div>
                      {fileError && (
                        <p className="text-red-600 flex justify-center sm:ml-20 md:ml-20">
                          {fileError}
                        </p>
                      )}

                      {/* Placa y Serial */}
                      {renderInput({
                        label: "Placa",
                        name: "placa",
                        value: placa,
                        onChange: handlePlacaChange,
                        readOnly: false,
                        type: "text",
                        uppercase: true,
                        placeholder: "AA123AA",
                        max: 8,
                        disabled: true,
                        error: placaError,
                      })}

                      {renderInput({
                        label: "Serial de Carrocería",
                        name: "serial",
                        value: serial,
                        onChange: handleSerialChange,
                        readOnly: false,
                        type: "text",
                        uppercase: true,
                        placeholder: "9GAMM6101AB01502",
                        disabled: true,
                        error: serialError,
                      })}
                    </div>
                  </div>

                  {/* Columna derecha */}
                  <div className="w-full md:w-1/2 pl-1 -mx-2 sm:mx-0 md:mx-0 sm:pl-10 sm:border-s-2 md:pl-10 md:border-s-2">
                    {/* Selectores de vehículo */}
                    {renderSelect({
                      label: "Clase",
                      name: "class",
                      value: classVehicle,
                      onChange: handleClassChange,
                      options: classVehicles,
                      disabled: !isEditing || paramOwnerVehicle,
                      error: classVehicleError,
                    })}

                    {renderSelect({
                      label: "Año",
                      name: "year",
                      value: year,
                      onChange: handleYearChange,
                      options: years,
                      disabled: !isEditing || paramOwnerVehicle,
                      error: yearError,
                    })}

                    {renderSelect({
                      label: "Marca",
                      name: "brand",
                      value: brand,
                      onChange: handleBrandChange,
                      options: brands,
                      disabled: !isEditing || paramOwnerVehicle,
                      error: brandError,
                    })}

                    {renderInput({
                      label: "Modelo",
                      name: "modelo",
                      value: modelo,
                      onChange: handleModeloChange,
                      readOnly: false,
                      type: "text",
                      uppercase: true,
                      placeholder: "Ej. Corsa",
                      max: 25,
                      disabled: !isEditing || paramOwnerVehicle,
                      error: modeloError,
                    })}

                    {renderInput({
                      label: "Color",
                      name: "color",
                      value: color_vehicle,
                      onChange: handleColorChange,
                      readOnly: false,
                      type: "text",
                      uppercase: true,
                      placeholder: "Ej. VERDE",
                      max: 10,
                      disabled: !isEditing || paramOwnerVehicle,
                      error: colorError,
                    })}

                    {/* Selector de Tipo */}
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 sm:text-xl md:text-xl text-sm font-montserrat">
                          Tipo
                        </label>
                      </div>
                      <div className="w-2/3">
                        <select
                          className="w-full md:text-2xl sm:text-xl colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900 text-xs"
                          name="tipo"
                          value={tipo}
                          onChange={handleTipoChange}
                          disabled={true}
                        >
                          <option value="" disabled>
                            Seleccione
                          </option>
                          <option value="private">Privado</option>
                          <option value="public">Público</option>
                        </select>
                      </div>
                    </div>
                    {tipoError && (
                      <p className="text-red-600 text-sm">{tipoError}</p>
                    )}

                    {/* Selector de Servicio */}
                    <div className="flex items-center mb-5">
                      <div className="w-1/3">
                        <label className="text-blue-900 sm:text-xl md:text-xl text-sm font-montserrat">
                          Servicio
                        </label>
                      </div>
                      <div className="w-2/3">
                        <select
                          className="w-full md:text-2xl sm:text-xl colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900 text-xs"
                          name="servicio"
                          value={servicio}
                          onChange={handleServicioChange}
                          disabled={true}
                        >
                          <option value="" disabled>
                            Seleccione
                          </option>
                          <option value="load">Carga</option>
                          <option value="transport">Transporte</option>
                          <option value="particular">Particular</option>
                        </select>
                      </div>
                    </div>
                    {servicioError && (
                      <p className="text-red-600 text-sm">{servicioError}</p>
                    )}
                  </div>
                </div>

                {/* Sección de Recibos de Pago */}
                <div className="mt-8 mx-4 md:mx-10 border-y-2">
                  <h3 className="text-blue-900 mt-2 text-xl font-montserrat font-bold mb-4">
                    Recibos de Pago
                  </h3>
                  <div className="overflow-x-auto">
                    <SimpleTable
                      route={
                        recordInvoice?.some(
                          (invoice) => invoice.state_invoice !== "Abierto"
                        )
                          ? "/page/payment/paymentReceipts/record/"
                          : "/page/payment/pendingPayment/record/"
                      }
                      columns={columns_invoice}
                      data={recordInvoice || []}
                    />
                  </div>
                </div>
              </div>
              <div
                id="current2"
                className={currentStep === 2 ? "visible " : "hidden"}
              >
                <div className="mx-2 sm:mx-28 md:mx-28">
                  <div className="flex-grow flex justify-center sm:text-3xl md:text-3xl text-sm text-slate-500">
                    <b> Requisitos</b>
                  </div>
                </div>
                <div className="container mx-auto px-6 py-4">
                  {requirements.map((requirement) => (
                    <div
                      key={requirement.requirement_id}
                      className="flex flex-col mb-2 border-2 p-2 rounded-lg border-gray-200 bg-slate-200 text-blue-900 shadow-2xl shadow-gray-300"
                      id={`expedient-#${requirement.requirement_id}`}
                    >
                      {/* Nombre del requisito */}
                      <div className="mb-2">
                        <h3 className="text-blue-900 font-bold text-xl">
                          {requirement.name}
                        </h3>
                      </div>

                      {/* Contenedor principal con scroll horizontal en mobile */}
                      <div className="md:grid md:grid-cols-5 md:gap-6">
                        {/* Contenedor interno para scroll en mobile */}
                        <div className="flex overflow-x-auto pb-2 space-x-4 md:contents md:space-x-0">
                          {/* Input Número */}
                          <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset]">
                            <div className="flex flex-col items-center h-full">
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
                                  requirement.have || !isEditing
                                    ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                    : "text-blue-900 bg-white dark:bg-white dark:text-blue-900"
                                }`}
                                value={requirement.number || ""}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  handleInputChange(
                                    e,
                                    requirement.requirement_id
                                  );
                                }}
                                disabled={requirement.have || !isEditing}
                              />
                            </div>
                          </div>

                          {/* Input Fecha de Expedición */}
                          {requirement.expedition_date && (
                            <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset]">
                              <div className="flex flex-col items-center h-full">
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
                                    requirement.have || !isEditing
                                      ? "bg-slate-300 dark:bg-slate-300 bg-opacity-30 text-blue-900 text-opacity-45"
                                      : "text-blue-900 bg-white dark:bg-white dark:text-blue-900"
                                  }`}
                                  value={requirement.date_expedition || ""}
                                  onKeyDown={(e) => e.preventDefault()}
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
                                      e.target.value = "";
                                    } else if (e.target.value > today) {
                                      alert(
                                        "La fecha de expedición no puede ser mayor al día de hoy."
                                      );
                                      e.target.value = "";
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
                            </div>
                          )}

                          {/* Input Fecha de Expiración */}
                          {requirement.expiration_date && (
                            <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset]">
                              <div className="flex flex-col items-center h-full">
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
                                    requirement.have || !isEditing
                                      ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                      : "text-blue-900 bg-white dark:bg-white dark:text-blue-900"
                                  }`}
                                  value={requirement.date_expiration || ""}
                                  onKeyDown={(e) => e.preventDefault()}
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
                            </div>
                          )}

                          {/* Input Imagen */}
                          <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset]">
                            <div className="flex flex-col items-center h-full">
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
                                      requirement.have || !isEditing
                                        ? "bg-red-300 bg-opacity-50 rounded-lg"
                                        : "bg-red-500 rounded-lg shadow-md"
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
                          </div>

                          {/* Checkbox Lo Tengo */}
                          <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset]">
                            <div className="flex flex-col items-center h-full">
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
                                  onChange={(e) =>
                                    handleInputChange(
                                      e,
                                      requirement.requirement_id
                                    )
                                  }
                                  disabled={!isEditing}
                                />
                                <span className="slider"></span>
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>

                      <p
                        id={`error-file-${requirement.requirement_id}`}
                        className="text-red-600 flex justify-center"
                      ></p>
                    </div>
                  ))}
                  {errorExpedients && (
                    <p className="text-red-600 flex justify-center">
                      {errorExpedients}
                    </p>
                  )}
                </div>
              </div>
              {errorMessages && (
                <div
                  className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl relative mb-7 text-center"
                  role="alert"
                >
                  <span className="block sm:inline">{errorMessages}</span>
                </div>
              )}
              {isOpen && (
                <ModalCalculateDeclared
                  isVisible={showModal}
                  onClose={() => setShowModal(false)}
                  dataSearch={dataCalculate}
                />
              )}
              <ModalValidate
                isVisible={validateModal}
                onClose={() => setValidateModal(false)}
                msj={
                  "La clase de vehículo seleccionada, no posee un costo de servicio."
                }
              />
              {currentStep === 1 && (
                <div className="flex justify-center my-2">
                  <button
                    type="button"
                    className="mt-2 mb-2 justify-center py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                    onClick={() => {
                      searchRequeriments();
                      searchDataCalculate();
                    }}
                  >
                    <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                      <b>SIGUIENTE</b>
                    </p>
                  </button>
                </div>
              )}
              {currentStep === 2 && (
                <div className="flex">
                  <div className="flex space-x-4 justify-center items-center w-full mx-2 sm:mx-20 md:mx-20 mb-4 mt-4">
                    <button
                      type="button"
                      className="justify-center w-2/9 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                      onClick={handleBack}
                    >
                      <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                        <b>ANTERIOR</b>
                      </p>
                    </button>
                    {isEditing && (
                      <button
                        type="button"
                        className="justify-center w-2/9 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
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
                          // setServicioError("");
                          if (
                            !dataCalculate ||
                            !dataCalculate.service_cost_name
                          ) {
                            setValidateModal(true);
                            return;
                          }
                          handleModal();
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
              <ModalSearchOwner
                isVisible={showModalOwnerSearch}
                onClose={() => setShowModalOwnerSearch(false)}
                onUpdateDocument={handleUpdateDocument}
                onAddOwner={handleUpdateDocument}
                data={{ owner_vehicle: owner_vehicle }}
              />
            </div>
          </div>
        </div>
      </form>
      <FooterEn />
    </>
  );
}
