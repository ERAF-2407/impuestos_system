"use client";
import React, { useState, useEffect, ChangeEvent, FormEvent } from "react";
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

interface dataCalculate {
  service_cost_name: string;
  total_service_cost: string;
  cost_ucd: string;
  period: string;
}

export default function PatentVehicleCreate() {
  useDocumentTitle("Crear Vehículos");

  const [isOpen, setIsOpen] = useState(true);
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [validateModal, setValidateModal] = useState(false);

  const [name, setName] = useState("");

  const [placaError, setPlacaError] = useState("");
  const [fileError, setFileError] = useState("");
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

  const [owner_vehicle, setOwnerVehicle] = useState(true);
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
  const [showModalOwnerSearch, setShowModalOwnerSearch] = useState(false);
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
          console.log("Paso inválido");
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

    const data = {
      class_vehicle_id: classVehicle,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result: any = await fetchData(
      `${url}/website/patent/vehicle/consult/requierement`,
      {
        token,
      }
    );
    if (result) {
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

  useEffect(() => {
    console.log(requirements); // Verificar el estado actualizado
  }, [requirements]);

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
        errorFile.innerText = "Debe subir una imagen jpeg, png o archivo PDF";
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
      } else if (["image/jpeg", "image/png"].includes(file.type)) {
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

  // const validateRequirements = () => {

  //   for (let requirement of requirements) {
  //     // Aquí va la lógica de validación actual
  //     if (!requirement.have) {
  //       if (requirement.expedition_date) {
  //         if (!requirement.number || !requirement.file) {
  //           return false;
  //         }
  //       } else if (requirement.expiration_date) {
  //         if (
  //           !requirement.number ||
  //           !requirement.expedition_date ||
  //           !requirement.file
  //         ) {
  //           return false;
  //         }
  //       }
  //     } else if (
  //       !requirement.number ||
  //       !requirement.date_expedition ||
  //       !requirement.date_expiration ||
  //       !requirement.file
  //     ) {
  //       return false;
  //     }
  //   }

  //   return true; // Si llegamos aquí, significa que todos los requisitos fueron válidos
  // };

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
    setBrand("");
    setYear("");
    setModelo("");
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

  const createSubmit = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);
    const expedientLost = await collectData();

    if (formData.get("owner_vehicle") == "on") {
      var owner_vehicle_bool = "true";
    } else {
      var owner_vehicle_bool = "false";
    }
    var circulation_card_binary = "";

    if (cardConfig === "True") {
      if (circulation_card) {
        circulation_card_binary = await convertFileToBase64(circulation_card);
      }
    }

    const data = {
      usser_id: session.user.user_id,
      tax_id: session.user.taxpayer_session,
      taxpayer_create: String(formData.get("taxpayer_create")).toUpperCase(),
      year: formData.get("year"),
      tipo: formData.get("tipo"),
      service: formData.get("servicio"),
      license_plate: String(formData.get("placa")).toUpperCase(),
      body_serial: formData.get("serial"),
      brand_id: formData.get("brand"),
      model: formData.get("modelo"),
      class_vehicle_id: formData.get("class"),
      colors_vehicle: formData.get("color"),
      owner_vehicle: owner_vehicle_bool,
      rif_owner: String(formData.get("rif_owner")).toUpperCase(),
      filename: circulation_card?.name,
      circulation_type: circulation_card?.type,
      photo: circulation_card_binary,
      expedient_ids: expedientLost,
      cardConfig: cardConfig,
    };

    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/create/patent/vehicle`,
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

  const searchDataCalculate = async () => {
    setDataCalculate(null);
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

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <form onSubmit={createSubmit}>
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
                  <h1 className="font-bold sm:text-3xl md:text-3xl text-xl text-blue-900 opacity-80 ml-8 mb-4">
                    {" "}
                    Vehículo
                  </h1>
                </div>
              </div>
              <div className="border-t-2"></div>
              <br />

              <div
                id="current1"
                className={currentStep === 1 ? "visible " : "hidden"}
              >
                <div className="mx-2 sm:mx-28 md:mx-8">
                  {/* Contenedor flex para las dos columnas principales */}
                  <div className="flex flex-wrap -mx-4">
                    {/* Primera columna (w-1/2) */}
                    <div className="w-full md:w-1/2 px-4">
                      <div className="flex-grow mb-4 flex justify-start text-xs sm:text-xl md:text-2xl text-slate-500">
                        <b className="sm:mr-8 md:mr-8 mr-12">Contribuyente</b>
                        <b>{name}</b>
                      </div>

                      {/* Checkbox Es propietario */}
                      <div className="flex justify-between mb-4">
                        <div className="w-1/2 text-left pr-5">
                          <label className="text-blue-900 sm:text-xl md:text-xl text-xs font-montserrat">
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
                      })}

                      {renderInput({
                        label: "Rif del propietario",
                        name: "rif_owner",
                        value: rif_owner,
                        readOnly: true,
                        type: "text",
                        uppercase: true,
                        required: true,
                      })}

                      {/* Adjuntar carnet de circulación */}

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
                                  const file = event.target.files?.[0];
                                  const validFileTypes = [
                                    "image/jpeg",
                                    "image/png",
                                    "application/pdf",
                                  ];

                                  if (!file) {
                                    console.error("No file selected");
                                    return;
                                  }

                                  if (!validFileTypes.includes(file.type)) {
                                    setFileError(
                                      "Debe subir una imagen jpeg, png o archivo PDF"
                                    );
                                    setIsLoading(false);
                                    return;
                                  } else if (
                                    ["image/jpeg", "image/png"].includes(
                                      file.type
                                    )
                                  ) {
                                    if (file.size > 3000000) {
                                      setFileError(
                                        "Las imagenes no pueden pesar mas de 3 MB"
                                      );
                                      setIsLoading(false);
                                      return;
                                    }
                                  } else {
                                    if (file.size > 8000000) {
                                      setFileError(
                                        "Los archivos PDF no pueden pesar mas de 8 MB"
                                      );
                                      setIsLoading(false);
                                      return;
                                    }
                                  }

                                  setFileError("");
                                  setCirculationCard(file);
                                }
                              }}
                              className="hidden"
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
                        <p className="text-red-600 flex justify-center sm:ml-20 md:ml-20 ">
                          {fileError}
                        </p>
                      )}

                      {/* Campos del vehículo */}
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
                        error: serialError,
                      })}
                    </div>

                    {/* Segunda columna (w-1/2) */}
                    <div className="w-full md:w-1/2 pl-1 mx-4 sm:mx-0 md:mx-0 sm:pl-10 sm:border-s-2 md:pl-10 md:border-s-2">
                      {renderSelect({
                        label: "Clase",
                        name: "class",
                        value: classVehicle,
                        onChange: handleClassChange,
                        options: classVehicles,
                        error: classVehicleError,
                      })}

                      {renderSelect({
                        label: "Año",
                        name: "year",
                        value: year,
                        onChange: handleYearChange,
                        options: years,
                        error: yearError,
                      })}

                      {renderSelect({
                        label: "Marca",
                        name: "brand",
                        value: brand,
                        onChange: handleBrandChange,
                        options: brands,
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
                        error: colorError,
                      })}

                      {/* Selector de Tipo */}
                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 sm:text-xl md:text-xl text-xs font-montserrat">
                            Tipo
                          </label>
                        </div>
                        <div className="w-2/3">
                          <select
                            className="w-full md:text-2xl sm:text-xl colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900 text-xs"
                            name="tipo"
                            value={tipo}
                            onChange={handleTipoChange}
                            disabled={false}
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
                        <p className="text-red-600 flex justify-center sm:ml-20 md:ml-20 ">
                          {tipoError}
                        </p>
                      )}
                      {/* Sección de Servicio (ocupa todo el ancho) */}
                      <div className="mt-4">
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 sm:text-xl md:text-xl text-xs font-montserrat">
                              Servicio
                            </label>
                          </div>
                          <div className="w-2/3">
                            <select
                              className="w-full sm:text-xl md:text-2xl text-xs colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 sm:pl-10 md:pl-10 pl-1 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                              name="servicio"
                              value={servicio}
                              onChange={handleServicioChange}
                              disabled={false}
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
                          <p className="text-red-600 flex justify-center sm:ml-20 md:ml-20 sm:text-xl md:text-xl text-xs ">
                            {servicioError}
                          </p>
                        )}
                      </div>
                    </div>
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
                <div className="container mx-aut2 px-0 mb-2 sm:px-4 md:px-4 py-5">
                  {requirements.map((requirement) => (
                    <>
                      <div
                        key={requirement.requirement_id}
                        className="flex flex-col mb-4 border-2 p-2 rounded-lg border-gray-200 bg-slate-200 text-blue-900 shadow-2xl shadow-gray-300"
                        id={`expedient-#${requirement.requirement_id}`}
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
                                  htmlFor={`data-name-${requirement.requirement_id}`}
                                  className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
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
                                    handleInputChange(
                                      e,
                                      requirement.requirement_id
                                    );
                                  }}
                                  disabled={requirement.have}
                                />
                              </div>
                            </div>

                            {/* Input Fecha de Expedición */}
                            {requirement.expedition_date && (
                              <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                                <div className="flex flex-col items-center h-full">
                                  <label
                                    htmlFor={`data-date-expedition-${requirement.requirement_id}`}
                                    className="text-blue-900 sm:text-base md:text-base text-xs  mb-2 text-center"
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
                                    disabled={requirement.have}
                                  />
                                </div>
                              </div>
                            )}

                            {/* Input Fecha de Expiración */}
                            {requirement.expiration_date && (
                              <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                                <div className="flex flex-col items-center h-full">
                                  <label
                                    htmlFor={`data-date-expiration-${requirement.requirement_id}`}
                                    className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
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
                                      } else if (e.target.value < today) {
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
                                    disabled={requirement.have}
                                  />
                                </div>
                              </div>
                            )}

                            {/* Input Imagen */}
                            <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                              <div className="flex flex-col items-center h-full">
                                <label
                                  htmlFor={`data-image-${requirement.requirement_id}`}
                                  className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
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
                                    disabled={requirement.have}
                                    className="hidden"
                                  />
                                  <div className="flex items-center justify-center w-full">
                                    <div
                                      className={`flex items-center justify-center text-center px-4 py-2 max-w-[140px] truncate ${
                                        requirement.have
                                          ? "bg-orange-400 bg-opacity-30 rounded-lg"
                                          : " bg-red-500 rounded-lg shadow-md hover:bg-orange-400 transition duration-300"
                                      }`}
                                    >
                                      <span className="sm:text-base md:text-base text-xs text-white text-truncate ">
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
                                  htmlFor={`data-have-${requirement.requirement_id}`}
                                  className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center"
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
                                  />
                                  <span className="slider"></span>
                                </label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <p
                        id={`error-file-${requirement.requirement_id}`}
                        className="text-red-600 flex justify-center text-xs sm:text-base md:text-base"
                      ></p>
                    </>
                  ))}
                  {errorExpedients && (
                    <p className="text-red-600  flex justify-center text-xs sm:text-base md:text-base">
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
                  <span className="block sm:inline text-xs sm:text-base md:text-base">
                    {errorMessages}
                  </span>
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
                <div className="flex justify-center pt-2 my-2 border-t-2">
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
                  <div className="flex space-x-4 justify-between items-center w-full mx-2 sm:mx-20 md:mx-20 mb-4">
                    <button
                      type="button"
                      className="justify-center w-2/9 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                      onClick={handleBack}
                    >
                      <p className="flex-1 justify-end text-xs sm:text-sm md:text-base">
                        <b>ANTERIOR</b>
                      </p>
                    </button>
                    <button
                      type="button"
                      className="justify-center w-2/9 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                      onClick={() => {
                        if (typeof placa !== "string" || !placa.trim()) {
                          setPlacaError("Debe llenar el campo de la Placa.");
                          return; // Evita que el usuario avance si hay errores
                        }
                        setPlacaError("");

                        if (typeof serial !== "string" || !serial.trim()) {
                          setSerialError(
                            "Debe llenar el campo del Serial de Carroceria."
                          );
                          return;
                        }
                        setSerialError("");

                        if (
                          typeof classVehicle !== "string" ||
                          !classVehicle.trim()
                        ) {
                          setClassVehicleError(
                            "Debe Selecionar un campo de la Clase."
                          );
                          return;
                        }
                        setClassVehicleError("");
                        if (typeof year !== "string" || !year.trim()) {
                          setYearError("Debe Selecionar el campo del Año.");
                          return;
                        }
                        setYearError("");

                        if (typeof brand !== "string" || !brand.trim()) {
                          setBrandError(
                            "Debe Selecionar el campo de la Marca."
                          );
                          return; // Evita que el usuario avance si hay errores
                        }
                        setBrandError("");

                        if (typeof modelo !== "string" || !modelo.trim()) {
                          setModeloError("Debe llenar el campo del Modelo.");
                          return; // Evita que el usuario avance si hay errores
                        }
                        setModeloError("");

                        if (typeof tipo !== "string" || !tipo.trim()) {
                          setTipoError("Debe Selecionar un tipo.");
                          return; // Evita que el usuario avance si hay errores
                        }
                        setTipoError("");

                        if (typeof servicio !== "string" || !servicio.trim()) {
                          setServicioError(
                            "Debe Selecionar el campo del servicio."
                          );
                          return; // Evita que el usuario avance si hay errores
                        }
                        setServicioError("");
                        if (!validateRequirements()) {
                          // Detener el proceso si la validación falla
                          setErrorExpedients(
                            "Se deben llenar todos los datos de los requisitos que posea."
                          );
                          return;
                        }
                        // Continuar con el proceso si la validación fue exitosa
                        setErrorExpedients("");
                        
                        const isValidFileSize = validateSizeFiles(requirements)
                        if (isValidFileSize) {
                          setErrorExpedients("El tamaño total de los archivos adjuntos en los requisitos excede el límite máximo de 7 MB")
                          return
                        }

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
                        <b>ENVIAR</b>
                      </p>
                    </button>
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
