"use client";

import React, {
  useState,
  useEffect,
  ChangeEvent,
  FocusEvent,
  FormEvent,
} from "react";
import FooterEn from "@/app/components/Footer/FooterEn";
import Modal from "@/app/components/Modal/Modal";
import axios from "axios";
import { useSession, signIn } from "next-auth/react";
import jwt from "jsonwebtoken";
import { useRouter } from "next/navigation";
import { renderInput, renderSelect } from "@/app/components/RenderField";
import "flowbite";
import LoadingOverlay from "@/app/components/Loader";
import { CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import Carga from "@/app/components/Carga";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

interface CreateProfile {
  required?: boolean;
}

interface UserSession {
  user: {
    email?: string;
    fullname?: string;
    user_id?: number;
    taxpayer_id?: string;
    taxpayer_session?: string;
    session_id?: string;
    csrf_token?: string;
    check?: string;
    profile?: string;
    params?: { [key: string]: any };
  };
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

export default function RecordProfile() {
  useDocumentTitle("Perfil");

  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const [rifError, setRifError] = useState("");
  const [stateError, setStateError] = useState("");
  const [municipalityError, setMunicipalityError] = useState("");
  const [parishError, setParishError] = useState("");
  const [sectorError, setSectorError] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [movilError, setMovilError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [nameError, setNameError] = useState("");

  const steps: any = 3;
  const totalSteps = 4;
  const [isOpen, setIsOpen] = useState(true);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  const [currentStep, setCurrentStep] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [rif, setRif] = useState("");
  const [origen, setOrigen] = useState("");
  const [identidad, setIdentidad] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [states, setStates] = useState<State[]>([]);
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
  const [phone, setPhone] = useState("");
  const [movil, setMovil] = useState("");
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        if (!taxpayer) {
          const fetchTaxpayer = async () => {
            const data = {
              taxpayer_id: session.user.taxpayer_id,
              taxpayer_session: session.user.taxpayer_session,
            };
            const token = jwt.sign(data, `${secretKey}`);
            const result = await fetchData(`${url}/website/profile`, { token });
            if (result) {
              setTaxpayer(result.taxpayer);
              setName(result.taxpayer.name);
              setRif(result.taxpayer.rif);
              let origin = result.taxpayer.rif;
              switch (origin[0]) {
                case "V":
                  setOrigen("Venezolano");
                  setIdentidad(origin.slice(1, -1));
                  break;
                case "E":
                  setOrigen("Extranjero");
                  setIdentidad(origin.slice(1, -1));
                  break;
                default:
                  setOrigen("");
              }
              setState(result.taxpayer.state_id);
              setMunicipality(result.taxpayer.municipality_id);
              setParish(result.taxpayer.parish_id);
              setSector(result.taxpayer.sector);
              setPhone(result.taxpayer.phone);
              setMovil(result.taxpayer.movil);
            }
          };
          fetchTaxpayer();
        }
      }
    }
  }, [url, secretKey, session, router, taxpayer]);

  const handlePhoneBlur = () => {
    const rawValue = phone.replace(/\D/g, "");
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

  const handleRifChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value.toUpperCase();
    setRif(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setRifError("");
    }
  };

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setName(valor.toLocaleUpperCase());

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setNameError("");
    }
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

  const handleStateChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    setState(valor);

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

  const handleRifBlur = (event: FocusEvent<HTMLInputElement>) => {
    const value = event.target.value.toUpperCase();
    const regex = /^[VE]\d{9}$/;

    if (regex.test(value)) {
      switch (value[0]) {
        case "V":
          setOrigen("Venezolano");
          setIdentidad(value.slice(1, -1));
          break;
        case "E":
          setOrigen("Extranjero");
          setIdentidad(value.slice(1, -1));
          break;
        default:
          setOrigen("");
      }
    } else {
      setRif("");
      setOrigen("");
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
  }, [state, url]);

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
  }, [municipality, url]);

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
  // }, [parish, url]);
  // Este efecto se ejecuta cada vez que cambia el estado de error
  useEffect(() => {
    if (error) {
      setIsOpen(true); // Si hay un error, abre el modal
    }
  }, [error]);

  const createSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);

    const data = {
      // username: formData.get("userName"),
      name: formData.get("userName"),
      // email: session.user.email,
      // identity: formData.get("identidad"),
      // origin: formData.get("origen"),
      // rif: formData.get("rif"),
      state_id: Number(formData.get("state")),
      municipality_id: Number(formData.get("municipality")),
      parish_id: Number(formData.get("parish")),
      sector: formData.get("sector"),
      local_phone_number: formData.get("phone"),
      cellphone_number: formData.get("movil"),
      taxpayer_id: session.user.taxpayer_id,
      // is_migration: true,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/write/profile`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      // console.log(response);
      const res = await JSON.parse(response.data.result);
      // console.log(res);

      if (res.status) {
        try {
          const data = {
            taxpayer_id: session.user.taxpayer_session,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/get/is_retention`, {
            token,
          });
          let params = session.user.params || {};
          if (result.status) {
            params.is_retention = result.ret;
          }

          const resNext = await signIn("credentials", {
            user_id: session.user.user_id,
            fullname: formData.get("userName"),
            session_id: session.user.session_id,
            csrf_token: session.user.csrf_token,
            check: session.user.check,
            email: session.user.email,
            taxpayer_id: session.user.taxpayer_id,
            taxpayer_session: session.user.taxpayer_session,
            redirect: false,
            profile: session.user.profile,
            params: params ? JSON.stringify(params) : "{}",
          });
          // console.log(resNext);
          if (resNext?.error) {
            if (resNext?.error) console.error(resNext.error as string);
          }

          if (resNext?.ok) return router.push("/page/profile");
        } catch (error) {
          console.error(error);
        }
        // router.push("/page/profile/record");
        location.reload();
        setIsLoading(false);
      } else {
        console.log("Error res");
        console.log(res.error);
        setIsLoading(false);
      }
    } catch (error) {
      console.log("error normal");
      console.error(error);
      setIsLoading(false);
    }
  };

  // Función para cerrar el modal
  const onClose = () => {
    setIsOpen(false);
  };

  if (!taxpayer) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <form
        onSubmit={createSubmit}
        className="isolate  px-4 sm:px-20 md:px-20 py-12  sm:py-32 md:py-3 lg:px-8 flex flex-col items-center"
      >
        {isLoading && <Carga />}

        <div className="bg-gray-100 shadow-lg rounded-lg p-2 w-full  sm:m-10  md:m-10 m-1  max-w-6xl pb-20">
          <div>
            <div className="  ">
              <div className="flex items-center">
                <a href="/page/profile">
                  <div className="icono-grande -mr-5 ml-4 sm:ml-16 md:16">
                    <FontAwesomeIcon
                      icon={faArrowLeftLong}
                      fontSize={30}
                      className="text-blue-900 cursor-pointer h-6 w-6 sm:h-10 sm:w-10  md:h-10 md:w-10"
                    />
                  </div>
                </a>
                <div className="flex-grow  ml-8 flex justify-start text-xl sm:text-3xl md:text-3xl text-slate-500">
                  <b>Datos del Perfil</b>
                </div>

                <div>
                  <button
                    hidden={showEdit}
                    type="button"
                    className="justify-center py-1 mr-5 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg "
                    onClick={() => {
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
                    className="justify-center py-1 px-1 mr-2 border-red-700 border-2 hover:bg-red-550 text-red-700 hover:bg-red-700 hover:text-white font-montserrat rounded-lg "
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
              <div className="border-b-2 bg-gray-100 -mx-2 sm:-mx-16 md:-mx-2.5 mb-2 mt-2"></div>

              <div
                id="current1"
                className={currentStep === 1 ? "visible " : "hidden"}
              >
                <h1 className="  font-medium text-xl sm:text-2xl md:text-2xl mb-6 text-blue-900 opacity-80 text-center">
                  Datos Generales
                </h1>
                <div className="border-b-2 bg-gray-100 -mx-2 sm:-mx-16 md:-mx-2.5 mb-4 -mt-5"></div>

                <div className="mx-4 sm:mx-28 md:mx-28 ">
                  {renderInput({
                    label: "RIF",
                    name: "rif",
                    value: rif,
                    onChange: handleRifChange,
                    onBlur: handleRifBlur,
                    readOnly: true,
                    type: "text",
                    uppercase: false,
                    required: true,
                    placeholder: "V000000000 ó E000000000",
                    error: rifError,
                    disabled: true,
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
                    label: "Nombres y Apellido",
                    name: "userName",
                    value: name,
                    onChange: handleNameChange,
                    readOnly: false,
                    type: "text",
                    uppercase: true,
                    required: true,
                    disabled: true,
                    error: nameError,
                  })}

                  <div className="border-b-2 bg-gray-100 -mx-7 sm:-mx-10 md:-mx-28 mb-2 -mt-2"></div>

                  <div className="font-medium text-xl sm:text-2xl md:text-2xl mb-6 text-blue-900 opacity-80 text-center">
                    Dirección Fiscal
                  </div>
                  <div className="border-b-2 bg-gray-100 -mx-7 sm:-mx-10 md:-mx-28 mb-4 -mt-5"></div>

                  {renderSelect({
                    label: "Estado",
                    name: "state",
                    value: state,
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
                    onChange: handleSectorChange,
                    readOnly: false,
                    type: "text",
                    uppercase: false,
                    required: true,
                    disabled: !showEdit,
                    error: sectorError,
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
                    disabled: !showEdit,
                    placeholder: "04243235180", // Placeholder sin guiones
                    max: 11, // Asegúrate de usar maxLength para limitar la longitud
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
                    disabled: !showEdit,
                    placeholder: "04163235108",
                    error: movilError,
                    max: 11,
                  })}
                </div>
              </div>
              {isOpen && error && (
                <div className="dialog-container ">
                  <div className="modal rounded-4xl ">
                    <div
                      id="modal_declaration"
                      className="max-w-lg  px-10 py-10 bg-opacity-60 border rounded-3xl shadow-2xl text-center dark:border-bg-gray-700 relative"
                    >
                      <button
                        className="absolute top-0 right-0 m-2 bg-transparent text-blue-900 font-bold py-1 px-3 round-modals focus:outline-none hover:bg-red-700 hover:text-white-fff"
                        onClick={onClose}
                      >
                        X
                      </button>
                      <h5 className="mt-6 mb-8 text-2xl font-bold text-center tracking-tight dark:text-red-700  text-red-700">
                        Dato incorrecto, necesitamos corregirlo
                      </h5>
                      <p className="mb-3 p-2 font-semibold font-montserrat   text-gray-700 dark:text-blue-900 text-xl">
                        {error}
                      </p>
                      <button
                        className="bg-red-500 text-xl hover:bg-red-700 hover:text-white-fff text-white font-bold py-2 px-4 rounded-3xl ml-0"
                        onClick={() => onClose()}
                      >
                        Cerrar
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {currentStep === 1 && (
          <Modal isVisible={showModal} onClose={() => setShowModal(false)} />
        )}
        {currentStep === 1 && showEdit && (
          <div className="flex justify-center">
            <button
              type="button"
              className="mt-1 mb-10 justify-center py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
              onClick={() => {
                if (typeof rif !== "string" || !rif.trim()) {
                  setRifError("Debe llenar el campo del RIF.");
                  return; // Evita que el usuario avance si hay errores
                }
                setRifError("");
                if (typeof name !== "string" || !name.trim()) {
                  setNameError("Debe llenar el campo del Nombres y Apellido.");
                  return; // Evita que el usuario avance si hay errores
                }
                setNameError("");
                if (!state) {
                  setStateError("Debe llenar el campo del Estado.");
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
                  setSectorError("Debe llenar el campo del nombre del Sector.");
                  return;
                }
                setSectorError("");

                if (typeof phone !== "string" || !phone.trim()) {
                  setPhoneError("Debe llenar el campo del Teléfono Principal.");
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

                setShowModal(true);
              }}
            >
              <p className="flex-1 justify-center text-xs sm:text-base md:text-base">
                <b>FINALIZAR</b>
              </p>
            </button>
          </div>
        )}
      </form>
      <FooterEn />
    </>
  );
}
