"use client";

import React, {
  useState,
  useEffect,
  ChangeEvent,
  FormEvent,
  useContext,
  useCallback,
} from "react";
import { useSession } from "next-auth/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeftLong,
  faEllipsis,
  faTrashCan,
} from "@fortawesome/free-solid-svg-icons";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import { useRouter, useParams } from "next/navigation";
import { CircularProgressbar } from "react-circular-progressbar";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import FooterEn from "@/app/components/Footer/FooterEn";
import Modal from "@/app/components/Modal/Modal";
import ModalDocuments from "@/app/components/Modal/ModalCreateDocuments";
import axios from "axios";
import jwt from "jsonwebtoken";
import LoadingOverlay from "@/app/components/Loader";
import "react-circular-progressbar/dist/styles.css";
import "flowbite";
import Carga from "@/app/components/Carga";
import { GlobalContext } from "@/app/context/GlobalContext";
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
  new_doc: boolean;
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

export default function AddPersonalSignature() {
  useDocumentTitle("Firma Personal");

  const [nameSignatureError, setNameSignatureError] = useState("");
  const [objectSignatureError, setObjectSignatureError] = useState("");
  const [documentsError, setDocumentsError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [stateError, setStateError] = useState("");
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

  const [rif, setRif] = useState("");
  const [origen, setOrigen] = useState("");
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [states, setStates] = useState<State[]>([]);
  const [stateId, setState] = useState<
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
  const [name, setName] = useState("");
  const [nameSignature, setNameSignature] = useState("");
  const [street, setStreet] = useState("");
  const [homeNumber, setHomeNumber] = useState("");
  const [phone, setPhone] = useState<string>("");
  const [movil, setMovil] = useState<string>("");

  const [objectSignature, setObjectSignature] = useState("");

  const [documents, setDocuments] = useState<Document[]>([]);
  const [identidad, setIdentidad] = useState("");
  const [building, setBuilding] = useState("");
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [id, setId] = useState<string | number | readonly string[] | undefined>(
    ""
  );
  const [showEdit, setShowEdit] = useState(false);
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

  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/accountManagement/personalSignature/record");
      return null;
    }
    return state.value.id;
  }, [state.value, router]);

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
            setTaxpayer(result.taxpayer);
            setName(result.taxpayer.name);
            setRif(result.taxpayer.rif);
            setIdentidad(result.taxpayer.identity);
            if (result.taxpayer.origin === "V") {
              setOrigen("Venezolano");
            } else {
              setOrigen("Extranjero");
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [secretKey, url, session, router]);

  useEffect(() => {
    if (taxpayer) {
      const fetchRecord = async () => {
        setIsLoading(true);
        const storedRecord = getFromLocalStorage(`taxpayerId`);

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
            console.log(storedRecord);
            const data = {
              taxpayer_id: storedRecord,
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(
              `${url}/website/record/personal/signature`,
              { token }
            );
            if (result) {
              setId(storedRecord);
              setState(result.taxpayer.state_id);
              setMunicipality(result.taxpayer.municipality_id);
              setParish(result.taxpayer.parish_id);
              setSector(result.taxpayer.sector);
              setStreet(result.taxpayer.street);
              setBuilding(result.taxpayer.building);
              setHomeNumber(result.taxpayer.house);
              setPhone(result.taxpayer.phone);
              setMovil(result.taxpayer.movil);
              setNameSignature(result.taxpayer.signature_name);
              setObjectSignature(result.taxpayer.purpose_company);
              setDocuments(result.taxpayer.data_mercantile);
              saveToLocalStorage(`taxpayerId`, getId());
            }
          } else if (storedRecord !== record_id) {
            const data = {
              taxpayer_id: record_id,
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(
              `${url}/website/record/personal/signature`,
              { token }
            );
            if (result) {
              setId(record_id);
              setState(result.taxpayer.state_id);
              setMunicipality(result.taxpayer.municipality_id);
              setParish(result.taxpayer.parish_id);
              setSector(result.taxpayer.sector);
              setStreet(result.taxpayer.street);
              setBuilding(result.taxpayer.building);
              setHomeNumber(result.taxpayer.house);
              setPhone(result.taxpayer.phone);
              setMovil(result.taxpayer.movil);
              setNameSignature(result.taxpayer.signature_name);
              setObjectSignature(result.taxpayer.purpose_company);
              setDocuments(result.taxpayer.data_mercantile);
              saveToLocalStorage(`taxpayerId`, getId());
            }
          } else {
            const data = {
              taxpayer_id: record_id,
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(
              `${url}/website/record/personal/signature`,
              { token }
            );
            if (result) {
              setId(record_id);
              setState(result.taxpayer.state_id);
              setMunicipality(result.taxpayer.municipality_id);
              setParish(result.taxpayer.parish_id);
              setSector(result.taxpayer.sector);
              setStreet(result.taxpayer.street);
              setBuilding(result.taxpayer.building);
              setHomeNumber(result.taxpayer.house);
              setPhone(result.taxpayer.phone);
              setMovil(result.taxpayer.movil);
              setNameSignature(result.taxpayer.signature_name);
              setObjectSignature(result.taxpayer.purpose_company);
              setDocuments(result.taxpayer.data_mercantile);
              saveToLocalStorage(`taxpayerId`, getId());
            }
          }
        } else {
          const data = {
            taxpayer_id: getId(),
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(
            `${url}/website/record/personal/signature`,
            { token }
          );
          if (result) {
            setId(getId());
            setState(result.taxpayer.state_id);
            setMunicipality(result.taxpayer.municipality_id);
            setParish(result.taxpayer.parish_id);
            setSector(result.taxpayer.sector);
            setStreet(result.taxpayer.street);
            setBuilding(result.taxpayer.building);
            setHomeNumber(result.taxpayer.house);
            setPhone(result.taxpayer.phone);
            setMovil(result.taxpayer.movil);
            setNameSignature(result.taxpayer.signature_name);
            setObjectSignature(result.taxpayer.purpose_company);
            setDocuments(result.taxpayer.data_mercantile);
            saveToLocalStorage(`taxpayerId`, getId());
          }
        }
        setIsLoading(false);
      };
      fetchRecord();
    }
  }, [taxpayer, getId, url, secretKey, state.value]);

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
    const fetchStates = async () => {
      const result = await fetchData(`${url}/website/get/state`, {});
      if (result) {
        setStates(result.states);
      }
    };
    fetchStates();
  }, [url]);

  useEffect(() => {
    if (stateId) {
      const fetchMunicipalities = async () => {
        const result = await fetchData(`${url}/website/get/municipality`, {
          params: { state_id: stateId },
        });
        if (result) {
          setMunicipalities(result.municipalities);
        }
      };
      fetchMunicipalities();
    }
  }, [url, stateId]);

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

  const handlePhoneBlur = () => {
    const rawValue = phone.replace(/\D/g, "");
    const prefixAllowed = [
      "0412",
      "0414",
      "0416",
      "0424",
      "0422",
      "0426",
      "02",
    ];

    // Validación
    if (
      (rawValue.length !== 11 && rawValue.length !== 2) ||
      !prefixAllowed.some((prefix) => rawValue.startsWith(prefix))
    ) {
      setPhone("");
      setPhoneError(
        "Número inválido. Solo se permiten números con prefijos válidos."
      );
      return;
    }

    // Formateo solo si está completo
    if (rawValue.length === 11) {
      const formattedValue = `${rawValue.slice(0, 4)}-${rawValue.slice(
        4,
        7
      )}-${rawValue.slice(7)}`;
      setPhone(formattedValue);
    } else if (rawValue.length === 2 && rawValue === "02") {
      setPhone("02-XXX-XXXX");
    }
    // Si no está completo, se queda como está (sin formato)

    setPhoneError(null);
  };

  const handleMovilBlur = () => {
    const rawValue = movil.replace(/\D/g, "");
    const prefixAllowed = [
      "0412",
      "0414",
      "0416",
      "0422",
      "0424",
      "0426",
      "02",
    ];

    // Validación
    if (
      (rawValue.length !== 11 && rawValue.length !== 2) ||
      !prefixAllowed.some((prefix) => rawValue.startsWith(prefix))
    ) {
      setMovil("");
      setMovilError(
        "Número inválido. Solo se permiten números con prefijos válidos."
      );
      return;
    }

    // Formateo solo si está completo
    if (rawValue.length === 11) {
      const formattedValue = `${rawValue.slice(0, 4)}-${rawValue.slice(
        4,
        7
      )}-${rawValue.slice(7)}`;
      setMovil(formattedValue);
    } else if (rawValue.length === 2 && rawValue === "02") {
      setMovil("02-XXX-XXXX");
    }
    // Si no está completo, se queda como está (sin formato)

    setMovilError(null);
  };

  const handlePhoneChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setPhone(valor);

    const rawValue = event.target.value.replace(/\D/g, "");
    setPhone(rawValue); // Guarda solo números (sin guiones)
    setPhoneError(null); // Limpia errores al editar

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setPhoneError("");
    }
  };

  const handleMovilChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setMovil(valor);

    const rawValue = event.target.value.replace(/\D/g, "");
    setMovil(rawValue); // Guarda solo números (sin guiones)
    setMovilError(null); // Limpia errores al editar

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setMovilError("");
    }
  };

  const handleHomeNumberChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setHomeNumber(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setHomeNumberError("");
    }
  };
  const handleObjectSignatureChange = (
    event: ChangeEvent<HTMLTextAreaElement>
  ) => {
    const valor = event.target.value;
    setObjectSignature(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setObjectSignatureError("");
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

  const handleStateChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setState(valor);

    setMunicipality("");
    setParish("");
    setSector("");
    setBuilding("");

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setStateError("");
    }
  };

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

  function getModalDocuments() {
    setShowModalDocuments(true);
  }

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
        new_doc: true,
      },
    ]);
  };

  const handleRemoveDocument = (index: number) => {
    const newDocuments = documents.filter((_, i) => i !== index);
    setDocuments(newDocuments);
  };

  const clickCancel = () => {
    setShowEdit(false);
    return router.push(`/page/accountManagement/personalSignature/record`);
  };

  const updatePersonalSignature = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);

    const data = {
      taxpayer_id: id,
      csrf_token: session.user.csrf_token,
      name: formData.get("name_signature"),
      rif: formData.get("rif"),
      email: session.user.email,
      origin: formData.get("origen"),
      identity: formData.get("identidad"),
      declared: true,
      profile: false,
      type: "taxpayer",
      parent_id: Number(session.user.taxpayer_id),
      taxpayer: true,
      state_id: Number(formData.get("state")),
      municipality_id: Number(formData.get("municipality")),
      parish_id: Number(formData.get("parish")),
      sector: formData.get("sector"),
      building: formData.get("building"),
      street: formData.get("CalleAvenida"),
      house: formData.get("home_number"),
      local_phone_number: formData.get("phone"),
      cellphone_number: formData.get("movil"),
      signature_name: formData.get("name_signature"),
      purpose_company: formData.get("purpose_company"),
      personal_signature: true,
      is_migration: true,
      documents: documents,
      updated_profile: true,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/write/personal/signature`,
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

        router.push("/page/accountManagement/personalSignature");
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

  return (
    <>
      <div className=" flex flex-col items-center justify-center">
        <form onSubmit={updatePersonalSignature}>
          {isLoading && <Carga />}
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20">
                <NameTaxpayer data={taxpayerSession} />
                <div className=" bg-gray-100 container shadow-lg rounded-lg p-1 m-4 w-[20rem] sm:w-[80rem] md:w-[80rem]">
                  <div className=" flex  mt-2 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-20 md:mx-20 ">
                    <a href="/page/accountManagement/personalSignature">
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
                      <b>Crear Firma Personal</b>
                    </div>
                  </div>
                  <div
                    id="current1"
                    className={currentStep === 1 ? "visible " : "hidden"}
                  >
                    <div className="border-t border-gray-300 mt-3 pt-2 mx-2 sm:mx-20 md:mx-20"></div>

                    <div className="py-0">
                      <div className="flex justify-between ">
                        <div className="items-center mx-auto justify-center   mb-12 sm:text-2xl md:text-2xl text-xs flex text-slate-600 font-montserrat ">
                          Datos Generales
                        </div>

                        <div className="justify-end -mt-1  -mr-2">
                          <button
                            hidden={showEdit}
                            type="button"
                            className="justify-center py-1  mr-2 sm:mr-20 md:mr-20 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg "
                            onClick={() => {
                              setShowEdit(true);
                            }}
                          >
                            <p className="flex-1 justify-center  text-xs sm:text-base md:text-base">
                              <b>EDITAR</b>
                            </p>
                          </button>
                          <button
                            hidden={!showEdit}
                            type="button"
                            className="justify-center py-1 px-2 mr-2 sm:mr-20 md:mr-20  border-red-700 border-2 hover:bg-red-550 text-red-700 hover:bg-red-700 hover:text-white font-montserrat rounded-lg "
                            onClick={() => {
                              setShowEdit(false);
                              location.reload();
                            }}
                          >
                            <p className="flex-1 justify-center  text-xs sm:text-base md:text-base">
                              <b>CANCELAR</b>
                            </p>
                          </button>
                        </div>
                      </div>
                      <div className="border-t border-gray-300 -mt-9 mb-2  mx-2 sm:mx-20 md:mx-20"></div>
                      <div className="mx-2 sm:mx-28 md:mx-28">
                        {renderInput({
                          label: "RIF",
                          name: "rif",
                          value: rif,
                          readOnly: true,
                          type: "text",
                          uppercase: false,
                          required: true,
                          disabled: true,
                          max: 10,
                        })}
                        {renderInput({
                          label: "Origen",
                          name: "origen",
                          value: origen,
                          readOnly: true,
                          type: "text",
                          uppercase: false,
                          required: true,
                          disabled: true,
                        })}
                        {renderInput({
                          label: "Identidad",
                          name: "identidad",
                          value: identidad,
                          readOnly: true,
                          type: "number",
                          uppercase: false,
                          required: true,
                          disabled: true,
                        })}
                        {renderInput({
                          label: "Contribuyente",
                          name: "taxpayer",
                          value: name,
                          readOnly: true,
                          type: "text",
                          uppercase: true,
                          required: true,
                          disabled: true,
                        })}
                        {renderInput({
                          label: "Nombre de la Firma",
                          name: "name_signature",
                          value: nameSignature,
                          onChange: handleSignatureChange,
                          readOnly: false,
                          type: "text",
                          uppercase: true,
                          required: true,
                          disabled: true,
                          placeholder: "Nombre de la Firma",
                          error: nameSignatureError,
                        })}
                      </div>
                    </div>
                  </div>

                  <div
                    id="current2"
                    className={currentStep === 2 ? "visible " : "hidden"}
                  >
                    <div className="flex flex-col p-4 items-center justify-center">
                      <div className="mx-52 ">
                        <div className=" relative items-start justify-center w-full top-0 ">
                          <div className="sm:text-2xl md:text-2xl text-xs flex justify-center text-slate-600 font-montserrat mx-auto md:ml-16 lg:ml-5 my-2 ">
                            Información de la Firma Personal
                          </div>
                          <div className=" mx-48 :mx-auto">
                            <label
                              htmlFor="message"
                              className="block mb-2 text-xl font-montserrat text-slate-600 darktext-slate-600"
                            >
                              Objeto de la Firma Personal
                            </label>
                            <textarea
                              id="message"
                              name="purpose_company"
                              disabled={!showEdit}
                              value={objectSignature}
                              onChange={handleObjectSignatureChange}
                              maxLength={1000}
                              placeholder="Descripción de la Firma Personal"
                              className="flex p-2.5 text-xs sm:text-2xl md:text-2xl mx-auto colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 w-[19rem] h-[8rem]  sm:w-[35rem] sm:h-[12rem] md:w-[60rem] md:h-[12rem]  resize-none rounded-sm focus:outline-4 focus:outline-neutral-500 font-medium text-blue-900"
                            ></textarea>
                            {objectSignatureError && (
                              <p className="text-red-600  flex justify-center ml-20">
                                {objectSignatureError}
                              </p>
                            )}
                          </div>
                          <div className="sm:text-2xl md:text-2xl text-xs flex justify-center text-slate-600 font-montserrat mx-auto md:ml-16 lg:ml-5  my-3">
                            Documentos Constitutivos
                          </div>
                          <div className="hidden sm:block md:block">
                            <table className=" mx-auto  w-auto  text-left  rtl:text-center text-sm  text-white-fff dark:text-white-fff">
                              <thead className="text-xs text-white-fff bg-slate-500 ">
                                <tr>
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-xs sm:text-base md:text-base"
                                  >
                                    #
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-6 py-3  text-xs sm:text-base md:text-base"
                                  >
                                    Nombre del documento
                                  </th>

                                  <th
                                    scope="col"
                                    className="px-6 py-3  text-xs sm:text-base md:text-base"
                                  >
                                    Documento Legal (formato PDF, JPG o PNG)
                                  </th>
                                  {showEdit && (
                                    <th
                                      scope="col"
                                      className="px-6 py-3 text-xs sm:text-base md:text-base"
                                    >
                                      <FontAwesomeIcon icon={faEllipsis} />
                                    </th>
                                  )}
                                </tr>
                              </thead>
                              <tbody>
                                {documents.map((doc, index) => (
                                  <tr
                                    key={index}
                                    className="bg-white border-b dark:bg-white hover:bg-gray-50 text-xs sm:text-base md:text-base "
                                  >
                                    <th
                                      scope="row"
                                      className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base"
                                    >
                                      {index + 1}
                                    </th>
                                    <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base">
                                      {doc.name_mercantile}
                                    </td>
                                    <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base">
                                      {doc.filename}
                                    </td>
                                    {/* {showEdit && ( */}
                                    <td className="px-2 py-2">
                                      {showEdit &&
                                        documents[index]?.new_doc && (
                                          <>
                                            {(documents[index]?.new_doc ||
                                              index > 0) && (
                                              <button
                                                type="button"
                                                className={`buttons h-10 w-10 sm:h-10 sm:w-10 md:h-10 md:w-10 ${
                                                  !documents[index]?.new_doc &&
                                                  index > 0
                                                    ? "opacity-50 cursor-not-allowed"
                                                    : ""
                                                }`}
                                                onClick={() =>
                                                  handleRemoveDocument(index)
                                                }
                                                disabled={
                                                  !documents[index]?.new_doc &&
                                                  index > 0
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
                                            )}
                                          </>
                                        )}
                                    </td>
                                    {/* )} */}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div className="sm:hidden md:hidden">
                            <table className=" mx-auto w-auto  text-left  rtl:text-center text-sm  text-white-fff dark:text-white-fff">
                              <thead className="text-xs text-white-fff bg-slate-500 ">
                                <tr>
                                  <th
                                    scope="col"
                                    className="px-2 py-3 text-xs sm:text-base md:text-base"
                                  >
                                    #
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-2 py-3  text-xs sm:text-base md:text-base"
                                  >
                                    Nombre
                                  </th>

                                  <th
                                    scope="col"
                                    className="px-2  py-3 text-xs sm:text-base md:text-base"
                                  >
                                    Documento Legal
                                  </th>
                                  <th
                                    scope="col"
                                    className="px-2 py-3 text-xs sm:text-base md:text-base"
                                  >
                                    <FontAwesomeIcon icon={faEllipsis} />
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {documents.map((doc, index) => (
                                  <tr
                                    key={index}
                                    className="bg-white border-b dark:bg-white hover:bg-gray-50 text-xs sm:text-base md:text-base "
                                  >
                                    <th
                                      scope="row"
                                      className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base"
                                    >
                                      {index + 1}
                                    </th>
                                    <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base max-w-[140px] truncate">
                                      {doc.name_mercantile}
                                    </td>
                                    <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base">
                                      <div className="max-w-[120px] truncate">
                                        {doc.filename}
                                      </div>
                                    </td>
                                    <td className="px-2 py-2">
                                      {showEdit &&
                                        documents[index]?.new_doc && (
                                          <>
                                            {(documents[index]?.new_doc ||
                                              index > 0) && (
                                              <button
                                                type="button"
                                                className={`buttons h-10 w-10 sm:h-10 sm:w-10 md:h-10 md:w-10 ${
                                                  !documents[index]?.new_doc &&
                                                  index > 0
                                                    ? "opacity-50 cursor-not-allowed"
                                                    : ""
                                                }`}
                                                onClick={() =>
                                                  handleRemoveDocument(index)
                                                }
                                                disabled={
                                                  !documents[index]?.new_doc &&
                                                  index > 0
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
                                            )}
                                          </>
                                        )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {showEdit && (
                            <div className=" flex justify-start mx-48 sm:mx-80">
                              <a
                                onClick={getModalDocuments}
                                className="text-white bg-slate-500 font-medium rounded-full px-2 py-2.5  text-xs sm:text-base md:text-base text-center mt-2 cursor-pointer"
                              >
                                <b>Añadir Registro</b>
                              </a>
                            </div>
                          )}
                          {documentsError && (
                            <p className="text-red-600  flex justify-center ml-20">
                              {documentsError}
                            </p>
                          )}
                          <ModalDocuments
                            isVisible={showModalDocuments}
                            onClose={() => setShowModalDocuments(false)}
                            onAddDocument={handleAddDocument}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    id="current3"
                    className={currentStep === 3 ? "visible" : "hidden"}
                  >
                    <div className="items-start justify-center ml-16 mt-4 mb-4 my-2 sm:text-2xl md:text-2xl text-xs flex text-slate-600 font-montserrat ">
                      Dirección de contribuyente
                    </div>
                    <div className="mx-2 sm:mx-28 md:mx-28">
                      {renderSelect({
                        label: "Estado",
                        name: "state",
                        value: stateId,
                        onChange: handleStateChange,
                        options: states,
                        required: true,
                        disabled: !showEdit,
                        error: stateError,
                      })}

                      {renderSelect({
                        label: "Municipio",
                        name: "municipality",
                        value: municipality,
                        onChange: handleMunicipalityChange,
                        options: municipalities,
                        disabled: !showEdit,
                        required: true,
                        error: municipalityError,
                      })}

                      {renderSelect({
                        label: "Parroquia",
                        name: "parish",
                        value: parish,
                        onChange: handleParishChange,
                        options: parishes,
                        disabled: !showEdit,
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
                        disabled: !showEdit,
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
                        disabled: !showEdit,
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
                        placeholder: "Edificio / Local  /Casa ",
                        disabled: !showEdit,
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
                        placeholder: " Edificio N°23 /Local N°48 /Casa N°126",
                        disabled: !showEdit,
                        error: homeNumberError,
                      })}

                      {renderInput({
                        label: "Teléfono Principal",
                        name: "phone",
                        value: phone,
                        readOnly: false,
                        onChange: handlePhoneChange, // Manejador para cambios en tiempo real
                        onBlur: handlePhoneBlur, // Manejador para validación y formateo al perder el foco
                        type: "text",
                        uppercase: false,
                        required: true,
                        placeholder: "04243235180", // Placeholder sin guiones
                        max: 11, // Asegúrate de usar maxLength para limitar la longitud
                        disabled: !showEdit,
                        error: phoneError,
                      })}

                      {renderInput({
                        label: "Teléfono Secundario",
                        name: "movil",
                        value: movil,
                        readOnly: false,
                        onChange: handleMovilChange,
                        onBlur: handleMovilBlur,
                        type: "text",
                        uppercase: false,
                        required: true,
                        placeholder: "04163235108",
                        max: 11,
                        disabled: !showEdit,
                        error: movilError,
                      })}
                    </div>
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
                        if (!nameSignature) {
                          setNameSignatureError(
                            "Debe llenar el campo del nombre de la firma."
                          );
                          return; // Evita que el usuario avance si hay errores
                        }
                        setNameSignatureError("");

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
                        <p className="flex-1 justify-end ml-4">
                          <b>ATRAS</b>
                        </p>
                      </button>
                    </div>
                    <div className="flex  justify-center">
                      <div className="flex justify-end mr-4">
                        <button
                          type="button"
                          className="mt-10 py-2 px-6 text-xs sm:text-base md:text-base bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                          onClick={() => {
                            // Validación para currentStep === 2
                            if (!nameSignature) {
                              setNameSignatureError(
                                "Debe llenar el campo del nombre de la firma."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setNameSignatureError("");

                            if (!objectSignature) {
                              setObjectSignatureError(
                                "Debe llenar el campo de Objeto de la Firma Personal."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setObjectSignatureError("");
                            if (documents.length === 0) {
                              setDocumentsError(
                                "Debe cargar los Documentos Constitutivos."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setDocumentsError("");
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
                    <div className="flex justify-end ml-4">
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
                      <div className="flex justify-end mr-4">
                        {showEdit && (
                          <button
                            type="button"
                            className="mt-10 py-2 px-6 text-xs sm:text-base md:text-base bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                            onClick={() => {
                              if (!state) {
                                setStateError(
                                  "Debe llenar el campo del Estado."
                                );
                                return; // Evita que el usuario avance si hay errores
                              }
                              setStateError("");

                              if (!municipality) {
                                setMunicipalityError(
                                  "Debe llenar el campo del nombre del Municipio."
                                );
                                return;
                              }
                              setMunicipalityError("");

                              if (!parish) {
                                setParishError(
                                  "Debe llenar el campo del nombre de la Parroquia."
                                );
                                return;
                              }
                              setParishError("");
                              if (!sector) {
                                setSectorError(
                                  "Debe llenar el campo del nombre del Sector."
                                );
                                return;
                              }
                              setSectorError("");

                              if (
                                typeof street !== "string" ||
                                !street.trim()
                              ) {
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

                              if (typeof phone !== "string" || !phone.trim()) {
                                setPhoneError(
                                  "Debe llenar el campo del Teléfono Principal."
                                );
                                return; // Evita que el usuario avance si hay errores
                              }
                              setPhoneError("");
                              if (typeof movil !== "string" || !movil.trim()) {
                                setMovilError(
                                  "Debe llenar el campo del Teléfono Secundario."
                                );
                                return; // Evita que el usuario avance si hay errores
                              }
                              setMovilError("");

                              handleModal();
                            }}
                          >
                            <p className="flex-1 justify-end">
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
