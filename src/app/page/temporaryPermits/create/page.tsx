"use client";

import React, { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { useSession } from "next-auth/react";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import { useRouter } from "next/navigation";
import { CircularProgressbar } from "react-circular-progressbar";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import FooterEn from "@/app/components/Footer/FooterEn";
import Modal from "@/app/components/Modal/Modal";
import axios from "axios";
import jwt from "jsonwebtoken";
import LoadingOverlay from "@/app/components/Loader";
import "react-circular-progressbar/dist/styles.css";
import "flowbite";
import Carga from "@/app/components/Carga";
import MyMap from "@/app/components/Maps/Maps";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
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

interface Document {
  name_mercantile: string;
  filename: string;
  attachment: number;
}

interface PrivacyPolicies {
  required?: boolean; // Opcional, puedes omitirlo si siempre quieres que el campo sea requerido
}

type State = {
  id: number;
  name: string;
};

type Municipality = {
  id: number;
  name: string;
};

type Parish = {
  id: number;
  name: string;
};

type Sector = {
  id: number;
  name: string;
};

type TypeRtp = {
  id: number;
  name: string;
};

interface Requirement {
  name: string;
  number?: string;
  check?: boolean;
  file?: File | null;
  fileBase64?: string;
  fileName?: string;
  fileType?: string;
  req_id?: number;
}

type GestionOptions = { [key: string]: string };
const gestionOptions: GestionOptions = {
  GDU: "Gestión de Desarrollo Urbano",
  GH: "Gestión de Hacienda",
  GC: "Gestión de Catastro",
  GAT: "Gestión de Administración y Tesorería",
  GICO: "Gestión de Inspección y Control de Obras",
  GB: "Gestión de Bomberos",
  GT: "Gestión de Terminal",
  GMM: "Gestión de Mercado Municipal",
  GTP: "Gestión de Transporte",
  GSM: "Gestión de Sindicatura Municipal",
  GIM: "Gestión de Ingeniería Municipal",
};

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

export default function TemporaryPermitsCreate() {
  useDocumentTitle("Crear Solicitud de trámites y permisos");
  const [lat, setLat] = useState(0);
  const [lon, setLon] = useState(0);
  const [nameSignatureError, setNameSignatureError] = useState("");
  const [reasonsError, setReasonsError] = useState("");
  const [documentsError, setDocumentsError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [townhallData, setTownhall] = useState<ITaxpayer | null>(null);
  const [have, setHave] = useState(false);
  const [fileName, setFileName] = useState("");
  const [configs, setConfigs] = useState<TypeRtp[]>([]);
  const [typesRtp, setTypesRtp] = useState<TypeRtp[]>([]);
  const [typeRtp, setTypeRtp] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [config, setConfig] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [errorExpedients, setErrorExpedients] = useState("");

  const [pointReferenceError, setPointReferenceError] = useState("");
  const [pointReference, setPointReference] = useState("");
  const [nameConfig, setNameConfig] = useState("");
  const [textRtp, setTextRtp] = useState("");
  const [keyRtp, setKeyRtp] = useState("");

  const [configId, setConfigId] = useState(0);
  const [configError, setConfigError] = useState("");
  const [typeRtpError, setTypeRtpError] = useState("");
  const [municipalityError, setMunicipalityError] = useState("");
  const [parishError, setParishError] = useState("");
  const [sectorError, setSectorError] = useState("");
  const [streetError, setStreetError] = useState("");
  const [buildingError, setBuildingError] = useState("");
  const [homeNumberError, setHomeNumberError] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [movilError, setMovilError] = useState<string | null>(null);

  const steps: any = 3;
  const totalSteps = 3;
  const router = useRouter();
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const [currentStep, setCurrentStep] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showModalDocuments, setShowModalDocuments] = useState(false);
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [typeProceduress, setTypeProceduress] = useState<State[]>([]);
  const [state, setState] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [municipality, setMunicipality] = useState<
    string | number | readonly string[] | undefined
  >("");
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [parish, setParish] = useState<
    string | number | readonly string[] | undefined
  >("");
  // const [sectors, setSectors] = useState<Sector[]>([]);
  const [sector, setSector] = useState("");
  const [nameSignature, setNameSignature] = useState("");
  const [street, setStreet] = useState("");
  const [homeNumber, setHomeNumber] = useState("");
  const [phone, setPhone] = useState<string>("");
  const [movil, setMovil] = useState<string>("");

  const [reasons, setReasons] = useState("");

  const [documents, setDocuments] = useState<Document[]>([]);
  const [identidad, setIdentidad] = useState("");
  const [building, setBuilding] = useState("");
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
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
            setIdentidad(result.taxpayer.identity);
            if (result.taxpayer.origin === "V") {
            } else {
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [secretKey, url, session, router]);

  useEffect(() => {
    const fetchTypesRtp = async () => {
      const result = await fetchData(`${url}/website/get/type/rtp`, {});
      if (result) {
        setTypesRtp(result.types_rtp);
      }
    };
    fetchTypesRtp();
  }, [url]);

  useEffect(() => {
    if (typeRtp) {
      const fetchConfig = async () => {
        const data = {
          type_rtp: typeRtp,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/get/config/rtp`, {
          token,
        });

        if (result) {
          setConfigs(result.config);
          setConfigId(result.id);
        }
      };
      fetchConfig();
    }
  }, [url, typeRtp, secretKey]);

  useEffect(() => {
    if (config) {
      const fetchRequirements = async () => {
        const data = {
          config_id: config,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/get/requirements/rtp`, {
          token,
        });

        if (result) {
          setRequirements(result.requirements);
        }
      };
      fetchRequirements();
    }
  }, [url, config, secretKey]);

  const handleNext = () => {
    const FormOne = document.getElementById("current1");
    const FormTwo = document.getElementById("current2");
    const FormThree = document.getElementById("current3");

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
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    const FormOne = document.getElementById("current1");
    const FormTwo = document.getElementById("current2");
    const FormThree = document.getElementById("current3");

    // Manejo para cuando currentStep es 4, mostrando FormThree y ocultando FormFour
    if (currentStep === 4) {
      if (FormThree) {
        FormThree.style.display = "block";
      }
      setCurrentStep(currentStep - 1);
    } else if (currentStep === 3) {
      if (FormOne) {
        FormOne.style.display = "none";
      }
      if (FormTwo) {
        FormTwo.style.display = "block";
      }
      if (FormThree) {
        FormThree.style.display = "none";
      }
      setCurrentStep(currentStep - 1);
    } else if (currentStep === 2) {
      if (FormOne) {
        FormOne.style.display = "block";
      }
      if (FormTwo) {
        FormTwo.style.display = "none";
      }
      setCurrentStep(currentStep - 1);
    } else if (currentStep === 1) {
      if (FormOne) {
        FormOne.style.display = "block";
      }
      if (FormTwo) {
        FormTwo.style.display = "none";
      }
      setCurrentStep(currentStep - 1);
    }
  };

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

  useEffect(() => {
    const fetchStates = async () => {
      const result = await fetchData(`${url}/website/get/state`, {});
      if (result) {
        // setStates(result.states);
      }
    };
    fetchStates();
  }, [url]);

  useEffect(() => {
    if (state) {
      const fetchMunicipalities = async () => {
        const result = await fetchData(`${url}/website/get/municipality`, {
          params: { state_id: state },
        });
        if (result) {
          setMunicipalities(result.municipalities);
        }
      };
      fetchMunicipalities();
    }
  }, [url, state]);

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

  // useEffect(() => {
  //   if (parish) {
  //     const fetchSectors = async () => {
  //       const result = await fetchData(`${url}/website/get/sector`, {
  //         params: { parish_id: parish },
  //       });
  //       if (result) {
  //         setSectors(result.sectors);
  //       }
  //     };
  //     fetchSectors();
  //   }
  // }, [url, parish]);

  const handleFileReqChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files?.[0]; // Asegurarse de que hay un archivo
      const validFileTypes = ["image/jpeg", "image/png", "application/pdf"];

      if (!validFileTypes.includes(file.type)) {
        setErrorExpedients("Debe subir una imagen jpeg, png o archivo PDF");
        setIsLoading(false);
        setRequirements((prev) =>
          prev.map((req, i) =>
            i === index
              ? {
                  ...req,
                  file: null, // Guardar el archivo en el estado
                }
              : req
          )
        );
        return;
      } else if (["image/jpeg", "image/png"].includes(file.type)) {
        if (file.size > 3000000) {
          setErrorExpedients("Las imagenes no pueden pesar mas de 3 MB");
          setIsLoading(false);
          setRequirements((prev) =>
            prev.map((req, i) =>
              i === index
                ? {
                    ...req,
                    file: null, // Guardar el archivo en el estado
                  }
                : req
            )
          );
          return;
        }
      } else {
        if (file.size > 5000000) {
          setErrorExpedients("Los archivos PDF no pueden pesar mas de 5 MB");
          setIsLoading(false);
          setRequirements((prev) =>
            prev.map((req, i) =>
              i === index
                ? {
                    ...req,
                    file: null, // Guardar el archivo en el estado
                  }
                : req
            )
          );
          return;
        }
      }
      setErrorExpedients("");
      // Actualizar el estado correctamente utilizando el índice
      setRequirements((prev) =>
        prev.map((req, i) =>
          i === index
            ? {
                ...req,
                file: file, // Guardar el archivo en el estado
              }
            : req
        )
      );
    } else {
      setErrorExpedients("Archivo no seleccionado");
      return;
    }

    // Mensaje de log para comprobar si el archivo fue asignado
    console.log("Archivo asignado:");
  };

  const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setHave(event.target.checked);
  };

  const handleHomeNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setHomeNumber(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setHomeNumberError("");
    }
  };

  const handlePointReferenceChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setPointReference(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setPointReferenceError("");
    }
  };

  const handleReasonsChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const valor = event.target.value;
    setReasons(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setReasonsError("");
    }
  };

  const handleSignatureChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setNameSignature(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setNameSignatureError("");
    }
  };

  const handleStreetChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setStreet(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setStreetError("");
    }
  };

  const handleTypesRtpChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    const text = event.target.options[event.target.selectedIndex].text;
    const key = Object.keys(gestionOptions).find(
      (key) => gestionOptions[key] === text
    );
    console.log(text);
    console.log(key);

    setTypeRtp(valor);
    setTextRtp(text);
    setKeyRtp(key || "");
    setConfig("");
    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setTypeRtpError("");
    }
  };

  // const handleLicenceTypes = (event: ChangeEvent<HTMLSelectElement>) => {
  //   setLicenceType(event.target.value);
  //   if (event.target.value.trim()) {
  //     setObjectLicenceTypeError("");
  //   }
  // };

  const handleConfigChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    const text = event.target.options[event.target.selectedIndex].text;

    setConfig(valor);
    setNameConfig(text);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setConfigError("");
    }
  };

  const handleFileChange = (event: any) => {
    const filex = event.target.files[0];
    if (filex) {
      setFileName(filex.name);
    } else {
      setFileName("");
    }
  };

  const validateRequirements = () => {
    for (let requirement of requirements) {
      // Si el campo "have" es falso, validar los otros campos
      if (!requirement.check) {
        if (!requirement.number || !requirement.file) {
          // Si alguno de los campos está vacío, retorna para evitar la ejecución
          return false;
        }
      }
    }
    // Si todos los requerimientos cumplen las validaciones, continuar el proceso
    return true;
  };

  // Función para manejar cambios en los inputs
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const { name, value, type, checked } = e.target;

    setRequirements((prev) =>
      prev.map((req, i) =>
        i === index
          ? {
              ...req,
              [name]: type === "checkbox" ? checked : value,
              ...(type === "checkbox" && checked
                ? { number: "", file: null }
                : {}),
            }
          : req
      )
    );
  };

  useEffect(() => {
    console.log(requirements);
  }, [requirements]);

  const handleMunicipalityChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setMunicipality(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setMunicipalityError("");
    }
  };

  const handleParishChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setParish(valor);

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

  const handleAddDocument = (
    attachment: number,
    filename: string,
    name_mercantile: string
  ) => {
    setDocuments([
      ...documents,
      {
        attachment: attachment,
        filename: name_mercantile,
        name_mercantile: filename,
      },
    ]);
  };

  const handleLocationChange = (newLat: number, newLon: number) => {
    setLat(newLat);

    setLon(newLon);
  };

  // Función para convertir el ArrayBuffer a base64
  const convertArrayBufferToBase64 = (arrayBuffer: ArrayBuffer | null) => {
    if (arrayBuffer === null) return null;
    return Buffer.from(arrayBuffer).toString("base64");
  };

  // Función para convertir el archivo a base64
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

  // Función para procesar los requisitos solo cuando sea necesario (enviar)
  const processRequirements = async (requirements: Requirement[]) => {
    // Solo procesar los archivos cuando sea necesario
    const updatedRequirements = await Promise.all(
      requirements.map(async (req) => {
        if (!req.check && req.file) {
          const base64 = await convertFileToBase64(req.file);
          return {
            ...req,
            fileBase64: base64, // Guarda el archivo convertido a base64
            fileName: req.file.name,
            fileType: req.file.type,
          };
        }
        return req;
      })
    );
    return updatedRequirements;
  };

  const createRtp = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();
    const newRequiremenst = await processRequirements(requirements);

    console.log(newRequiremenst);
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

    const data = {
      taxpayer_id: session.user.taxpayer_session,
      user_id: session.user.user_id,
      category_selection: keyRtp,
      permit_id: config,
      message_option_checker_categ: textRtp,
      message_option_checker_permit: nameConfig,
      domain_categ_id_checker: `Trámites y Permisos / ${textRtp}`,
      requirement_id: newRequiremenst,
      statement_reasons: reasons,
      parish_id: parish,
      sector: sector,
      street: street,
      building: building,
      house: homeNumber,
      reference_point: pointReference,
      lat: lat,
      lng: lon,
      file0: "",
      transient_ids: "",
    };

    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/rtp/create`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      console.log(response);

      const res = await JSON.parse(response.data.result);
      if (res.status) {
        setIsLoading(false);
        router.push("/page/temporaryPermits");
        router.refresh();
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

  return (
    <>
      <div className=" flex flex-col items-center justify-center mt-2">
        <form onSubmit={createRtp}>
          {isLoading && <Carga />}
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20">
                <NameTaxpayer data={taxpayerSession} />
                <div className=" bg-gray-100 container shadow-lg rounded-lg p-1 m-4 w-[20rem] sm:w-[80rem] md:w-[80rem]">
                  <div className=" flex  mt-2 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-20 md:mx-20 ">
                    <a href="/page/temporaryPermits">
                      <div className="icono-grande mr-2 sm:mr-8 md:mr-8">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer"
                        />
                      </div>
                    </a>

                    <div className="w-10 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20  ">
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
                    <div className="mx-2 flex justify-center  sm:text-2xl md:text-2xl text-xs text-slate-500 font-montserrat">
                      <b>Solicitud Trámites y permisos</b>
                    </div>
                  </div>
                  <div className="border-t border-gray-300 mt-3 pt-5"></div>
                  <div
                    id="current1"
                    className={currentStep === 1 ? "visible " : "hidden"}
                  >
                    <div className="py-2">
                      <div className="mx-2 sm:mx-2 md:mx-28">
                        {renderSelect({
                          label: "Tipo de Trámites y permiso",
                          name: "typeRtp",
                          value: typeRtp,
                          onChange: handleTypesRtpChange,
                          options: typesRtp,
                          required: true,
                          error: typeRtpError,
                        })}

                        {renderSelect({
                          label: "Trámites y permiso",
                          name: "config",
                          value: config,
                          onChange: handleConfigChange,
                          options: configs,
                          disabled: !typeRtp,
                          required: true,
                          error: configError,
                        })}
                      </div>

                      {config && (
                        <>
                          <div className="border-t border-gray-300 mt-3 pt-5"></div>
                          <h1 className="font-bold sm:text-2xl md:text-2xl text-xs text-center text-blue-900 mr-0 sm:ml-8 md:ml-8">
                            Requisitos
                          </h1>
                          <div className="container mx-auto sm:px-4 md:px-4 px-0 py-1 sm:py-8 md:py-8 ">
                            {requirements.map((requirement, index) => (
                              <div
                                key={index}
                                className="flex flex-col mb-8 border-2 p-4 rounded-lg border-gray-200 bg-slate-200 text-blue-900 shadow-2xl shadow-gray-300 "
                              >
                                {/* Nombre del requisito */}
                                <div className="mb-4 ml-0 sm:ml-8 md:ml-8">
                                  <h3 className="text-blue-900 font-bold sm:text-2xl md:text-2xl text-xs">
                                    {requirement.name}
                                  </h3>
                                </div>

                                {/* Inputs en una fila */}
                                <div className="grid grid-cols-4 md:grid-cols-3 gap-1  ">
                                  {/* Input Número */}
                                  <div className="flex flex-col items-center mr-5">
                                    <label className="text-blue-900 text-xs sm:text-base md:text-base  mb-2 text-center">
                                      Número
                                    </label>
                                    <input
                                      type="text"
                                      name="number"
                                      className={`w-full px-0 sm:px-4 md:px-4 py-1 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-900 ${
                                        requirement.check
                                          ? "bg-slate-400 bg-opacity-30 text-blue-900 text-opacity-45"
                                          : "text-blue-900 bg-white dark:bg-white dark:text-blue-900"
                                      }`}
                                      value={requirement.number || ""}
                                      onChange={(e) =>
                                        handleInputChange(e, index)
                                      }
                                      disabled={requirement.check}
                                    />
                                  </div>

                                  {/* Input Imagen */}
                                  <div className="flex flex-col items-center">
                                    <label className="text-blue-900 text-xs sm:text-base md:text-base mb-2 text-center">
                                      Imagen
                                    </label>
                                    <label className="relative cursor-pointer">
                                      <input
                                        type="file"
                                        name="file"
                                        onChange={(event) =>
                                          handleFileReqChange(event, index)
                                        }
                                        disabled={requirement.check}
                                        className="hidden"
                                      />
                                      <div className="flex items-center justify-center w-full">
                                        <div
                                          className={`flex items-center justify-center text-center  px-2 sm:px-8 md:px-8 py-2 ${
                                            requirement.check
                                              ? "bg-orange-400 bg-opacity-30 rounded-lg"
                                              : " bg-red-500 rounded-lg shadow-md hover:bg-orange-400 transition duration-300"
                                          }`}
                                        >
                                          <span className="text-xs sm:text-sm text-white truncate max-w-[80px] sm:max-w-[100px] md:max-w-[120px] lg:max-w-[150px]">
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
                                    <label className="text-blue-900  text-xs sm:text-base mb-2 text-center ml-4">
                                      Lo Tengo
                                    </label>
                                    <label className="flex items-center  relative w-[120px] sm:w-[120px] md:w-[120px] h-[34px] ml-24">
                                      <input
                                        type="checkbox"
                                        name="check"
                                        checked={requirement.check || false}
                                        onChange={(e) =>
                                          handleInputChange(e, index)
                                        }
                                        // disabled={!isEditing}
                                      />
                                      <span className="slider"></span>
                                    </label>
                                  </div>
                                </div>
                              </div>
                            ))}
                            {errorExpedients && (
                              <p className="text-red-600  flex justify-center ml-36">
                                {errorExpedients}
                              </p>
                            )}
                          </div>
                        </>
                      )}
                      <div className="border-t border-gray-300 mt-10 pt-5"></div>

                      <div>
                        {/* Versión para desktop (hidden en mobile) */}
                        <div className="hidden md:block mx-28 mt-4">
                          <label
                            htmlFor="message"
                            className="block mb-2 text-xs sm:text-xl md:text-xl font-montserrat text-blue-900 darktext-slate-600"
                          >
                            Exposición de Motivos
                          </label>
                          <div className="flex justify-center items-center min-h-24">
                            <textarea
                              style={{
                                height: "15rem",
                                width: "50rem",
                              }}
                              id="message"
                              name="purpose_company"
                              value={reasons}
                              onChange={handleReasonsChange}
                              maxLength={1000}
                              placeholder="Escriba su Exposición de Motivos"
                              className="flex p-2 items-center sm:text-2xl md:text-2xl text-xs colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 w-full rounded-sm focus:outline-4 focus:outline-blue-900 font-medium text-blue-900"
                            ></textarea>
                          </div>
                        </div>

                        {/* Versión para mobile (hidden en desktop) */}
                        <div className="md:hidden">
                          <div className="ml-24">
                            <label
                              htmlFor="message"
                              className="block mb-2 text-xs sm:text-xl md:text-xl font-montserrat text-blue-900 darktext-slate-600"
                            >
                              Exposición de Motivos
                            </label>
                          </div>
                          <div className="mx-1 mt-4">
                            <textarea
                              id="message"
                              name="purpose_company"
                              value={reasons}
                              onChange={handleReasonsChange}
                              maxLength={1000}
                              placeholder="Escriba su Exposición de Motivos"
                              className="flex p-2 items-center sm:text-2xl md:text-2xl text-xs colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 rounded-sm focus:outline-4 focus:outline-blue-900 font-medium text-blue-900 w-[19rem] h-[10rem] sm:w-full md:w-full"
                            ></textarea>
                          </div>
                        </div>

                        {/* Mensaje de error (compartido para ambas versiones) */}
                        {reasonsError && (
                          <p className="text-red-600 flex justify-center ml-20 mt-4">
                            {reasonsError}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div
                    id="current2"
                    className={currentStep === 2 ? "visible " : "hidden"}
                  >
                    <div className="flex flex-col p-4 items-center justify-center">
                      {" "}
                      <div className="w-full max-w-screen-md">
                        {" "}
                        <div className="relative items-start justify-center w-full">
                          <div className="items-start justify-center ml-1 sm:ml-16  md:ml-16  -my-2 mb-4  sm:text-2xl md:text-2xl text-xs flex text-slate-600 font-montserrat ">
                            Ubicacíon del Permiso Temporal
                          </div>

                          <div className="border-t border-gray-300 mt-5 pt-5 -mx-44"></div>
                          <div className="sm:mx-2 md:mx-2 lg:-mx-28 ">
                            <div className="flex items-center mb-5">
                              <div className="w-1/3 text-left pr-5">
                                <label className="text-blue-900 text-xs  sm:text-xl md:text-xl font-montserrat">
                                  Estado
                                </label>
                              </div>
                              <div className="w-2/3">
                                <h1 className="font-medium text-xs  sm:text-xl md:text-xl text-blue-900 opacity-80 float-left">
                                  {townhallData?.state}
                                </h1>
                              </div>
                            </div>
                            <div className="flex items-center mb-5">
                              <div className="w-1/3 text-left pr-5">
                                <label className="text-blue-900 text-xs  sm:text-xl md:text-xl font-montserrat">
                                  Municipio
                                </label>
                              </div>
                              <div className="w-2/3">
                                <h1 className="font-medium text-xs  sm:text-xl md:text-xl text-blue-900 opacity-80 float-left">
                                  {townhallData?.municipality}
                                </h1>
                              </div>
                            </div>
                            <div className="">
                              {renderSelect({
                                label: "Parroquia",
                                name: "parish",
                                value: parish,
                                onChange: handleParishChange,
                                options: parishes,
                                disabled: !municipality,
                                required: true,
                                error: parishError,
                              })}

                              {/* {renderSelect({
                              label: "Sector",
                              name: "sector",
                              value: sector,
                              onChange: handleSectorChange,
                              options: sectors,
                              disabled: !parish,
                              required: true,
                            })} */}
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
                                placeholder: "Calle Bolivar / Av.Bolivar",
                                error: streetError,
                              })}

                              {renderInput({
                                label: "Edif/Casa",
                                name: "building",
                                value: building,
                                readOnly: false,
                                onChange: handleBuildingChange,
                                type: "text",
                                uppercase: false,
                                required: true,
                                placeholder: "Edificio / Local  /Casa ",
                                error: buildingError,
                              })}

                              {renderInput({
                                label: "Número Edif/Casa",
                                name: "home_number",
                                value: homeNumber,
                                readOnly: false,
                                onChange: handleHomeNumberChange,
                                type: "text",
                                uppercase: false,
                                required: true,
                                placeholder:
                                  " Edificio N°23 /Local N°48 /Casa N°126",
                                error: homeNumberError,
                              })}

                              {renderInput({
                                label: "Punto de Referencia",
                                name: "point_reference",
                                value: pointReference,
                                readOnly: false,
                                onChange: handlePointReferenceChange,
                                type: "text",
                                uppercase: false,
                                required: true,
                                placeholder: "Escuela Primaria San Martín",
                                error: homeNumberError,
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    id="current3"
                    className={currentStep === 3 ? "visible" : "hidden"}
                  >
                    <div className="items-start justify-center sm:ml-16 md:ml-16 my-2  -mt-2  sm:text-2xl md:text-2xl text-xs flex text-slate-600 font-montserrat ">
                      Dirección de contribuyente
                    </div>
                    <div className="border-t border-gray-300 mt-2 pt-2 sm:mt-5 sm:pt-5 md:mt-5 md:pt-5 -mx-2"></div>
                    <MyMap
                      onLocationChange={handleLocationChange}
                      initialLat={0}
                      initialLon={0}
                    />
                  </div>

                  {/* Puedes agregar más formularios aquí según sea necesario */}
                </div>
                {currentStep === 3 && (
                  <Modal
                    isVisible={showModal}
                    onClose={() => setShowModal(false)}
                  />
                )}
                {currentStep === 1 && (
                  <div className="flex justify-end my-2 mb-6 mr-4">
                    <button
                      type="button"
                      className="mt-2 mb-4 justify-end py-2 px-6 text-xs sm:text-base md:text-base bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                      onClick={() => {
                        if (!typeRtp) {
                          setTypeRtpError(
                            "Debe Seleccionar un Tipo de Trámites y permiso."
                          );
                          return; // Evita que el usuario avance si hay errores
                        }
                        setConfigError("");

                        if (!config) {
                          setConfigError(
                            "Debe Seleccionar un Trámites y permiso."
                          );
                          return; // Evita que el usuario avance si hay errores
                        }
                        setConfigError("");

                        if (!validateRequirements()) {
                          // Detener el proceso si la validación falla
                          setErrorExpedients(
                            "Se deben llenar todos los datos de los requisitos que posea."
                          );
                          return;
                        }
                        setErrorExpedients("");
                        if (!reasons) {
                          setReasonsError(
                            "Debe llenar el campo de Exposición de Motivos."
                          );
                          return; // Evita que el usuario avance si hay errores
                        }
                        setReasonsError("");

                        handleNext();
                      }}
                    >
                      <p className="flex-1 justify-end">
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
                    <div className="flex justify-end ">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-10 py-2 px-6 text-xs sm:text-base md:text-base bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end">
                          <b>ATRAS</b>
                        </p>
                      </button>
                    </div>
                    <div className="flex  justify-center">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          className="mt-10 py-2 px-6 text-xs sm:text-base md:text-base bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            if (typeof parish !== "string" || !parish.trim()) {
                              setParishError(
                                "Debe llenar el campo del nombre de la Parroquia."
                              );
                              return;
                            }
                            setParishError("");
                            if (typeof sector !== "string" || !sector.trim()) {
                              setSectorError(
                                "Debe llenar el campo del nombre del Sector."
                              );
                              return;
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
                                "Debe llenar el campo del Número Edif/Local/Casa."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setHomeNumberError("");

                            handleNext();
                          }}
                        >
                          <p className="flex-1 justify-end">
                            <b>SIGUIENTE</b>
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="flex  justify-between mb-10 -mt-8">
                    <div className="flex justify-end ">
                      <button
                        type="button"
                        className="justify-end w-2/9 mt-10 py-2 px-6 text-xs sm:text-base md:text-base bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                        onClick={handleBack}
                      >
                        <p className="flex-1 justify-end">
                          <b>ATRAS</b>
                        </p>
                      </button>
                    </div>
                    <div className="flex  justify-center">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          className="mt-10 py-2 px-6 text-xs sm:text-base md:text-base bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            handleModal();
                          }}
                        >
                          <p className="flex-1 justify-end">
                            <b>ENVIAR</b>
                          </p>
                        </button>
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
