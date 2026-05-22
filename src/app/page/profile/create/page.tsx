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
import Carga from "@/app/components/Carga";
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

export default function CreateProfile() {
  useDocumentTitle("Crear Perfil");

  const [rifError, setRifError] = useState("");
  const [stateError, setStateError] = useState("");
  const [municipalityError, setMunicipalityError] = useState("");
  const [parishError, setParishError] = useState("");
  const [sectorError, setSectorError] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [movilError, setMovilError] = useState<string | null>(null);
  const [nameError, setNameError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showError, setShowError] = useState(false);
  const steps: any = 2;
  const totalSteps = 2;
  // const [isOpen, setIsOpen] = useState(true);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const regex = /^[JGC]\d{9}$/;
  const [currentStep, setCurrentStep] = useState(1);
  const [showModal, setShowModal] = useState(false);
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

  const handlePhoneBlur = () => {
    let rawValue = phone.replace(/\D/g, ""); // Elimina caracteres no numéricos

    const prefixAllowed = [
      "0412",
      "0414",
      "0416",
      "0424",
      "0422",
      "0426",
      "02",
    ]; // Aceptar "02" como prefijo

    // Verifica longitud y prefijo
    if (
      (rawValue.length !== 11 && rawValue.length !== 2) || // Permitir 2 caracteres (prefijo)
      !prefixAllowed.some((prefix) => rawValue.startsWith(prefix)) // Verifica que comience con un prefijo válido
    ) {
      setPhone(""); // Limpia el campo si no cumple con los requisitos
      setPhoneError(
        "Número inválido. Solo se permiten números con prefijos válidos."
      );
      return;
    }

    // Si el número tiene solo el prefijo "02", completar con los siguientes 9 dígitos
    if (rawValue.length === 2 && rawValue === "02") {
      setPhone("02-XXX-XXXX"); // Formato predeterminado para "02"
      setPhoneError(null); // Limpia cualquier mensaje de error previo
      return;
    }

    // Formatea el número cuando ya se haya ingresado todo el número
    const formattedValue = `${rawValue.slice(0, 4)}-${rawValue.slice(
      4,
      7
    )}-${rawValue.slice(7)}`;

    setPhone(formattedValue); // Aplica el formato deseado
    setPhoneError(null); // Limpia cualquier mensaje de error previo
  };

  const handleMovilBlur = () => {
    let rawValue = movil.replace(/\D/g, ""); // Elimina caracteres no numéricos

    const prefixAllowed = [
      "0412",
      "0414",
      "0416",
      "0424",
      "0422",
      "0426",
      "02",
    ]; // Prefijos permitidos

    // Verifica longitud y prefijo
    if (
      (rawValue.length !== 11 && rawValue.length !== 2) || // Permitir 2 caracteres (prefijo)
      !prefixAllowed.some((prefix) => rawValue.startsWith(prefix)) // Verifica que comience con un prefijo válido
    ) {
      setMovil(""); // Limpia el campo si no cumple con los requisitos
      setMovilError(
        "Número inválido. Solo se permiten números con prefijos válidos."
      );
      return;
    }
    if (rawValue.length === 2 && rawValue === "02") {
      setMovil("02-XXX-XXXX"); // Formato predeterminado para "02"
      setMovilError(null); // Limpia cualquier mensaje de error previo
      return;
    }
    // Formatea el número
    const formattedValue = `${rawValue.slice(0, 4)}-${rawValue.slice(
      4,
      7
    )}-${rawValue.slice(7)}`;

    setMovil(formattedValue); // Aplica el formato deseado
    setMovilError(null); // Limpia cualquier mensaje de error previo
  };

  // const handleRifChange = (event: ChangeEvent<HTMLInputElement>) => {
  //   const valor = event.target.value.toUpperCase();
  //   setRif(valor);

  //   // Si el usuario comienza a escribir, se limpia el mensaje de error
  //   if (!valor.trim()) {
  //     setRifError("Debe llenar el campo del RIF.");
  //   } else {
  //     setRifError("");
  //   }
  // };

  // const handleRifChange = (event: ChangeEvent<HTMLInputElement>) => {
  //   const valor = event.target.value.toUpperCase();
  //   setRif(valor);
  //   const regex = /^[VE]\d{9}$/;

  //   if (regex.test(valor)) {
  //     setShowError(false);
  //     setOrigen("");
  //     setIdentidad("");
  //   }
  //   // Validación inmediata con mensajes de error claros
  //   if (!valor.trim()) {
  //     setRifError("Debe llenar el campo del RIF."); // Error si está vacío
  //   } else if (!/^[A-Z0-9]+$/.test(valor)) {
  //     setRifError("El RIF debe contener solo letras y números."); // Error si contiene caracteres no válidos
  //   } else if (valor.length < 8) {
  //     setRifError("El RIF debe tener al menos 8 caracteres."); // Validación opcional
  //   } else {
  //     setRifError(""); // Limpia el error si todo está bien
  //   }
  // };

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

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setPhoneError("");
    }
  };

  const handleMovilChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setMovil(valor);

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
      setMunicipality("");
      setParish("");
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
  const handleRifBlur = async (event: FocusEvent<HTMLInputElement>) => {
    const value = event.target.value.toUpperCase();
    const regex = /^[VE]\d{9}$/;

    if (!value.trim()) {
      setRifError("El RIF es obligatorio.");
      return;
    }
    if (!regex.test(value)) {
      setRifError("El RIF debe comenzar con V o E seguido de 9 números.");
      // setRif(""); // Borra el valor si no cumple con el formato
      setOrigen("");
      return;
    }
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
      const data = {
        rif: value,
      };
      const token = jwt.sign(data, `${secretKey}`);
      const result = await fetchData(`${url}/website/validate/rif/profile`, {
        token,
      });
      if (result.status === false) {
        setRifError(result.msj);
        return;
      }
      setRifError("");
    }
  };


  // const handleRifBlur = (event: FocusEvent<HTMLInputElement>) => {
  //   const value = event.target.value.toUpperCase();
  //   const regex = /^[JGC]\d{9}$/; // Permite  9 dígitos después de la letra

  //   if (!value.trim()) {
  //     setRifError("El RIF es obligatorio.");
  //     return;
  //   }

  //   if (!regex.test(value)) {
  //     setRifError("El RIF debe comenzar con V, J, G o C seguido de 9 números.");
  //     // setRif(""); // Borra el valor si no cumple con el formato
  //     setOrigen("");
  //     return;
  //   }

  //   // Si el RIF es válido, limpiamos el error y asignamos valores
  //   setRifError(""); // Borra el mensaje de error si es válido
  //   setRif(value); // Guarda el valor en el estado

  //   switch (value[0]) {
  //     case "V":
  //       setOrigen("Venezolano");
  //       setIdentidad(value.slice(1, -1));
  //       break;
  //     case "E":
  //       setOrigen("Extranjero");
  //       setIdentidad(value.slice(1, -1));
  //       break;
  //     default:
  //       setOrigen("");
  //   }
  // };

  useEffect(() => {
    if (session?.user?.fullname) {
      setName(session.user.fullname);
    }
  }, [session]);

  useEffect(() => {
    if (session && session.user.taxpayer_id !== "false") {
      router.push("/page/profile");
    }
  }, [session, router]);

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
  // Este efecto se ejecuta cada vez que cambia el estado de error

  const handleNext = () => {
    // Si currentStep es 1, muestra current1 y oculta current2
    if (currentStep === 1) {
      setError("");
      const FormOne = document.getElementById("current2");
      const FormTwo = document.getElementById("current1");

      // Muestra current1 y oculta current2
      if (FormOne) {
        FormOne.style.display = "block"; // Asegúrate de que current1 esté visible
      }
      if (FormTwo) {
        FormTwo.style.display = "none";
      }

      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    // Si currentStep es 2, muestra current2 y oculta current1
    if (currentStep === 2) {
      const FormOne = document.getElementById("current2");
      const FormTwo = document.getElementById("current1");

      // Muestra current2 y oculta current1
      if (FormTwo) {
        FormTwo.style.display = "block"; // Asegúrate de que current2 esté visible
      }
      if (FormOne) {
        FormOne.style.display = "none";
      }

      setCurrentStep(currentStep - 1);
    }
  };

  const createSubmit = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true); // deje hasta aqui
    event.preventDefault();
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);

    const data = {
      username: formData.get("userName"),
      name: formData.get("userName"),
      email: session.user.email,
      identity: formData.get("identidad"),
      origin: formData.get("origen"),
      rif: formData.get("rif"),
      state_id: Number(formData.get("state")),
      municipality_id: Number(formData.get("municipality")),
      parish_id: Number(formData.get("parish")),
      sector: formData.get("sector"),
      local_phone_number: formData.get("phone"),
      cellphone_number: formData.get("movil"),
      user_id: session.user.user_id,
      is_migration: true,
    };
    const token = jwt.sign(data, `${secretKey}`);
    // console.log(data);

    try {
      const response = await axios.post(
        `${url}/website/create/profile`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const res = await JSON.parse(response.data.result);
      if (res.status) {
        try {
          const data = {
            taxpayer_id: res.taxpayer_id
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
            taxpayer_id: res.taxpayer_id,
            taxpayer_session: res.taxpayer_id,
            redirect: false,
            profile: res.profile,
            params: params
              ? JSON.stringify(params)
              : "{}",
          });
          if (resNext?.error) {
            if (resNext?.error) setError(resNext.error as string);
            setIsLoading(false);
          }
          if (resNext?.ok) return router.push("/page/profile");
        } catch (error) {
          console.error(error);
          setIsLoading(false);
        }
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
    setIsLoading(false);
  };

  return (
    <>
      <form onSubmit={createSubmit}>
        {isLoading && <Carga />}
        <div className="flex flex-col justify-center items-center min-h-[calc(100vh-80px)] mb-4">
          <div>
            <div className=" bg-gray-100 container shadow-lg rounded-lg p-1 m-4 w-[20rem] sm:w-[80rem] md:w-[90rem]">
              <div className="flex items-center">
                <div className="w-10 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20   sm:mt-4 sm:ml-4  md:ml-0 md:mt-0 ml-4 mt-4 ">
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

                <div className="flex-grow  ml-8 flex justify-start sm:text-xl md:text-3xl text-base text-slate-500">
                  <b>Registro del Perfil</b>
                </div>
              </div>
              <div
                id="current1"
                className={currentStep === 1 ? "visible " : "hidden"}
              >
                <h1 className="  font-medium sm:text-xl md:text-2xl text-sm mb-10 text-blue-900 opacity-80 text-center">
                  Datos Generales
                </h1>
                <div className="md:mx-28 sm:mx-28 mx-2">
                  {renderInput({
                    label: "RIF",
                    name: "rif",
                    value: rif,
                    onChange: handleRifChange,
                    onBlur: handleRifBlur,
                    readOnly: false,
                    type: "text",
                    uppercase: false,
                    required: true,
                    placeholder: "V000000000 ó E000000000",
                    error: rifError,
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
                  })}
                  {renderInput({
                    label: "Identidad",
                    name: "identidad",
                    value: identidad,
                    readOnly: true,
                    type: "number",
                    uppercase: false,
                    required: true,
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
                    error: nameError,
                  })}
                </div>
              </div>

              <div
                id="current2"
                className={currentStep === 2 ? "visible" : "hidden"}
              >
                <div className="font-medium sm:text-xl md:text-2xl text-sm mb-10 text-blue-900 opacity-80 text-center">
                  Dirección Fiscal
                </div>
                <div className="md:mx-28 sm:mx-28 mx-2">
                  {renderSelect({
                    label: "Estado",
                    name: "state",
                    value: state,
                    onChange: handleStateChange,
                    options: states,
                    required: true,
                    error: stateError,
                  })}

                  {renderSelect({
                    label: "Municipio",
                    name: "municipality",
                    value: municipality,
                    onChange: handleMunicipalityChange,
                    options: municipalities,
                    disabled: !state,
                    required: true,
                    error: municipalityError,
                  })}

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
                    error: movilError,
                  })}
                </div>
              </div>
            </div>

            {currentStep === 2 && (
              <Modal
                isVisible={showModal}
                onClose={() => setShowModal(false)}
              />
            )}
            {currentStep === 1 && (
              <div className="flex justify-end mr-4">
                <button
                  type="button"
                  className="mt-10 justify-end py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                  onClick={() => {
                    if (typeof rif !== "string" || !rif.trim()) {
                      setRifError("Debe llenar el campo Rif.");
                      return; // Evita que el usuario avance si hay errores
                    }
                    if (rifError.trim()) {
                      // setRifError("Debe llenar correctamente el campo Rif.");
                      return; // Evita que el usuario avance si hay errores
                    }
                    setRifError("");
                    if (!rif.trim()) {
                      setRifError("El RIF es obligatorio.");
                      return;
                    }

                    // if (!regex.test(rif)) {
                    //   setRifError(
                    //     "El RIF debe comenzar con J, G o C seguido de 9 números."
                    //   );
                    //   return;
                    // }
                    if (typeof name !== "string" || !name.trim()) {
                      setNameError("Debe llenar el campo Contribuyente.");
                      return; // Evita que el usuario avance si hay errores
                    }
                    setNameError("");
                    handleNext();
                  }}
                >
                  <p className="flex-1 justify-end text-xs sm:text-base md:text-base">
                    <b>SIGUIENTE</b>
                  </p>
                </button>
              </div>
            )}
            {currentStep === 2 && (
              <div className="flex  justify-between mb-6">
                <div className="flex justify-end ml-4">
                  <button
                    type="button"
                    className="justify-end w-2/9 mt-10 py-2 px-6 bg-red-500 hover:bg-red-550 text-white font-montserrat rounded-3xl"
                    onClick={handleBack}
                  >
                    <p className="flex-1 justify-end text-xs sm:text-base md:text-base">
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
                        if (typeof state !== "string" || !state.trim()) {
                          setStateError("Debe llenar el campo del Estado.");
                          return; // Evita que el usuario avance si hay errores
                        }
                        setStateError("");

                        if (
                          typeof municipality !== "string" ||
                          !municipality.trim()
                        ) {
                          setMunicipalityError(
                            "Debe llenar el campo del nombre del Municipio."
                          );
                          return;
                        }
                        setMunicipalityError("");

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

                        setShowModal(true);
                      }}
                    >
                      <p className="flex-1 justify-end text-xs sm:text-base md:text-base">
                        <b>ENVIAR</b>
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </form>
      <FooterEn />
    </>
  );
}
