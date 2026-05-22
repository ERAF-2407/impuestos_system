"use client";
import React, {
  useState,
  useEffect,
  ChangeEvent,
  FocusEvent,
  FormEvent,
} from "react";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import FooterEn from "@/app/components/Footer/FooterEn";
import { useSession } from "next-auth/react";
import jwt from "jsonwebtoken";
import ModalDocuments from "@/app/components/Modal/ModalCreateDocuments";
import ModalRepresentative from "@/app/components/Modal/ModalCreateRepresentative";
import ModalRepresentativeEdit from "@/app/components/Modal/ModalCreateRepresentativeEdit";
import Modal from "@/app/components/Modal/Modal";
import "flowbite";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeftLong,
  faEllipsis,
  faPenToSquare,
  faPlus,
  faTrash,
  faTrashCan,
  faUser,
} from "@fortawesome/free-solid-svg-icons";

import { renderInput, renderSelect } from "@/app/components/RenderField";
import axios from "axios";
import { CircularProgressbar } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import LoadingOverlay from "@/app/components/Loader";
import { useRouter } from "next/navigation";
import Carga from "@/app/components/Carga";
import Link from "next/link";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import { log } from "console";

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

interface Document {
  name_mercantile: string;
  filename: string;
  attachment: number;
}

interface Representative {
  rif: string;
  // representative_id: number;
  name: string;
  ocupation: string;
  check: boolean;
  origin: string;
  identity: string;
  email: string;
  phone: string;
  occupation: string;
  occupationStr: string;
  representative: boolean;
}

const fetchData = async (url: any, data: any) => {
  try {
    if (url) {
      const response = await axios.post(url, data, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.data.result) {
        return JSON.parse(response.data.result);
      }
    }
  } catch (error) {
    // console.error("Error fetching data:", error);
    return null;
  }
};

export default function AddLegalAccount() {
  useDocumentTitle("Crear Cuenta Jurídica");

  const [selectedRepresentative, setSelectedRepresentative] =
    useState<Representative | null>(null);
  const [indexRepresentative, setIndexRepresentative] = useState(0);

  const [showModalRepresentativeEdit, setShowModalRepresentativeEdit] =
    useState(false);
  const [representativesError, setRepresentativesError] = useState("");
  const [objectSignatureError, setObjectSignatureError] = useState("");
  const [documentsError, setDocumentsError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [rifError, setRifError] = useState("");
  const [nameError, setNameError] = useState("");
  const [stateError, setStateError] = useState("");
  const [municipalityError, setMunicipalityError] = useState("");
  const [parishError, setParishError] = useState("");
  const [sectorError, setSectorError] = useState("");
  const [streetError, setStreetError] = useState("");
  const [buildingError, setBuildingError] = useState("");
  const [homeNumberError, setHomeNumberError] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [movilError, setMovilError] = useState<string | null>(null);

  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const regex = /^[JGC]\d{9}$/;
  const steps: any = 4;
  const totalSteps = 4;
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const [currentStep, setCurrentStep] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [identidad, setIdentidad] = useState("");
  const [showModalDocuments, setShowModalDocuments] = useState(false);
  const [showModalRepresentative, setShowModalRepresentative] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [representatives, setRepresentatives] = useState<Representative[]>([]);
  const [building, setBuilding] = useState("");
  const [street, setStreet] = useState("");
  const [homeNumber, setHomeNumber] = useState("");
  const [phone, setPhone] = useState<string>("");
  const [movil, setMovil] = useState<string>("");
  const [objectSignature, setObjectSignature] = useState("");

  const [rif, setRif] = useState("");
  const [origen, setOrigen] = useState("");
  const [taxpayer, setTaxpayer] = useState("");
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
  const [name, setName] = useState("");
  const handleNext = () => {
    const FormOne = document.getElementById("current1");
    const FormTwo = document.getElementById("current2");
    const FormThree = document.getElementById("current3");
    const FormFour = document.getElementById("current4");

    // Si currentStep es 1, muestra current1 y oculta current2
    if (currentStep === 1) {
      // Muestra current1 y oculta current2
      if (FormOne) {
        FormOne.style.display = "none"; // Asegúrate de que current1 esté visible
      }
      if (FormTwo) {
        FormTwo.style.display = "block";
      }
      if (FormThree) {
        FormThree.style.display = "none";
      }
      if (FormFour) {
        FormFour.style.display = "none";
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
        FormFour.style.display = "block";
      }
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    const FormOne = document.getElementById("current1");
    const FormTwo = document.getElementById("current2");
    const FormThree = document.getElementById("current3");
    const FormFour = document.getElementById("current4"); // Asumiendo que existe un FormFour

    // Manejo para cuando currentStep es 4, mostrando FormThree y ocultando FormFour
    if (currentStep === 4) {
      if (FormThree) {
        FormThree.style.display = "block";
      }
      if (FormFour) {
        FormFour.style.display = "none";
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
          }
        };
        fetchTaxpayer();
      }
    }
  }, [session, router, url, secretKey]);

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
    setName(valor.toUpperCase());

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setNameError("");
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

  const handleStreetChange = (event: ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setStreet(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setStreetError("");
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

  const handleModal = () => {
    setShowModal(!showModal);
  };

  const handleRifBlur = async (event: FocusEvent<HTMLInputElement>) => {
    const value = event.target.value.toUpperCase();
    const regex = /^[JGC]\d{9}$/; // Permite  9 dígitos después de la letra

    if (!value.trim()) {
      setRifError("El RIF es obligatorio.");
      return;
    }

    if (!regex.test(value)) {
      setRifError("El RIF debe comenzar con J, G o C seguido de 9 números.");
      // setRif(""); // Borra el valor si no cumple con el formato
      setOrigen("");
      return;
    }

    // Si el RIF es válido, limpiamos el error y asignamos valores
    setRifError(""); // Borra el mensaje de error si es válido
    setRif(value); // Guarda el valor en el estado
    if (regex.test(value)) {
      switch (value[0]) {
        case "J":
          setOrigen("Jurídico");
          break;
        case "G":
          setOrigen("Gubernamental");
          break;
        case "C":
          setOrigen("Comunal");
          break;
        default:
          setOrigen("");
      }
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
  };

  function getModalDocuments() {
    setShowModalDocuments(true);
  }

  function getModalRepresentative() {
    setShowModalRepresentative(true);
  }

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

  const handleAddRepresentative = (
    // representative_id: number,
    name: string,
    rif: string,
    origin: string,
    identity: string,
    email: string,
    phone: string,
    occupation: string,
    representative: boolean,
    check: boolean
  ) => {
    const hasChecked = representatives.some((item) => item.check === true);
    if (hasChecked && check) {
      setRepresentativesError("Ya se encuentra registrado un representante.");
      return;
    }

    const rifChecked = representatives.some((item) => item.rif === rif);
    if (rifChecked) {
      setRepresentativesError("Ya se encuentra registrado un representante.");
      setRepresentativesError("");
      return;
    }
    setRepresentativesError("");
    const ocupationStr =
      occupation == "representative" ? "Representante" : "Miembro de la Junta";

    setRepresentatives([
      ...representatives,
      {
        // representative_id: representative_id,
        name: name,
        rif: rif,
        ocupation: ocupationStr,
        check: check,
        origin: origin,
        identity: identity,
        email: email,
        phone: phone,
        occupation: occupation,
        occupationStr: ocupationStr,
        representative: representative,
      },
    ]);
  };

  const handleRepresentativeEdit = (
    name: string,
    rif: string,
    ocupation: string,
    origin: string,
    identity: string,
    email: string,
    phone: string,
    representative: boolean,
    check: boolean,
    indexList: number
  ) => {
    const ocupationStr =
      ocupation == "representative" ? "Representante" : "Miembro de la Junta";

    setRepresentatives((prevRepresentatives) => {
      // Verificar si hay otro representante marcado como check (excepto el actual que estamos editando)
      const hasOtherChecked = prevRepresentatives.some(
        (item, index) => item.check === true && index !== indexList
      );

      if (hasOtherChecked && check) {
        setRepresentativesError("Ya se encuentra registrado un representante.");
        return prevRepresentatives; // Retornar el estado anterior sin cambios
      }

      setRepresentativesError("");
      return prevRepresentatives.map((repre, index) =>
        index === indexList
          ? {
              representative_id: repre.representative,
              name: name,
              rif: rif,
              ocupation: ocupationStr,
              check: check,
              origin: origin,
              identity: identity,
              email: email,
              phone: phone,
              occupation: ocupation,
              occupationStr: ocupationStr,
              representative: representative,
              new_lr: false,
            }
          : repre
      );
    });

    setSelectedRepresentative(null);
    setIndexRepresentative(0);
  };

  // useEffect(() => {
  //   console.log(representatives);
  // }, [representatives]);

  const handleRemoveDocument = (index: number) => {
    const newDocuments = documents.filter((_, i) => i !== index);
    setDocuments(newDocuments);
  };

  const handleRemoveRepresentative = (index: number) => {
    const newRepresentatives = representatives.filter((_, i) => i !== index);
    setRepresentatives(newRepresentatives);
  };

  const handleEditRepresentative = (
    representative: Representative,
    index: number
  ) => {
    setIndexRepresentative(index);
    setSelectedRepresentative(representative);
    setShowModalRepresentativeEdit(true);
  };

  const createLegalAccount = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true); // deje hasta aqui
    event.preventDefault();
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);

    const data = {
      csrf_token: session.user.csrf_token,
      name: formData.get("taxpayer"),
      rif: formData.get("rif"),
      email: session.user.email,
      origin: formData.get("origen"),
      identity: formData.get("identidad"),
      declared: true,
      profile: false,
      type: "taxpayer",
      user_id: Number(session.user.user_id),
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
      purpose_company: formData.get("purpose_company"),
      is_migration: true,
      documents: documents,
      representatives: representatives,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/post/legal/account`,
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
        router.push("/page/profile");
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
      <div className=" flex flex-col  items-center justify-center">
        <form onSubmit={createLegalAccount}>
          {isLoading && <Carga />}

          <div className="  overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20">
                <NameTaxpayer data={taxpayerSession} />
                <div className=" bg-gray-100 container shadow-lg rounded-lg p-1 m-4 w-[20rem] sm:w-[80rem] md:w-[80rem]">
                  <div className=" flex  mt-2 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-20 md:mx-20 ">
                    <a href="/page/accountManagement/legalAccount">
                      <div className="icono-grande mr-2 sm:mr-8 md:mr-8">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer w-6 h-6 sm:w-16 sm:h-16 md:w-10 md:h-10"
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
                    <div className="mx-2 flex justify-center  text-xs sm:text-2xl md:text-2xl text-slate-500 font-montserrat">
                      <b>Crear Cuenta Jurídica</b>
                    </div>
                  </div>
                  <div
                    id="current1"
                    className={currentStep === 1 ? "visible " : "hidden"}
                  >
                    <div className="py-1">
                      <div className="items-start justify-center mt-4 mb-1 sm:mb-10 md:mb-10 my-1 sm:my-10 md:my-10 pt-2 text-xs sm:text-2xl md:text-2xl flex text-slate-600 font-montserrat ">
                        Datos Generales
                      </div>
                      <div className="mx-2 sm:mx-28 md:mx-28">
                        {renderInput({
                          label: "RIF",
                          name: "rif",
                          value: rif,
                          onChange: handleRifChange,
                          onBlur: handleRifBlur,
                          readOnly: false,
                          type: "text",
                          placeholder: "J000000000 G000000000 C000000000",
                          uppercase: false,
                          required: true,
                          max: 10,
                          error: rifError,
                        })}
                        {/* {rifError && (
                          <p className="text-red-600 flex justify-center ml-20 ">
                            {rifError}
                          </p>
                        )} */}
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
                          label: "Contribuyente",
                          name: "taxpayer",
                          value: name,
                          onChange: handleNameChange,
                          readOnly: false,
                          type: "text",
                          uppercase: false,
                          required: true,
                          error: nameError,
                        })}
                        {/* {nameError && (
                          <p className="text-red-600 flex justify-center ml-20">
                            {nameError}
                          </p>
                        )} */}
                      </div>
                    </div>
                  </div>
                  <div
                    id="current2"
                    className={currentStep === 2 ? "visible " : "hidden"}
                  >
                    <div className="items-start justify-center ml-16 mt-4 mb-4 my-2 text-xs sm:text-2xl md:text-2xl flex text-slate-600 font-montserrat ">
                      Dirección de contribuyente
                    </div>

                    <div className="mx-2 sm:mx-28 md:mx-28">
                      {renderSelect({
                        label: "Estado",
                        name: "state",
                        value: state,
                        onChange: handleStateChange,
                        options: states,
                        required: true,
                        error: stateError,
                      })}
                      {/* {stateError && (
                        <p className="text-red-600  flex justify-center ml-20 text-center">
                          {stateError}
                        </p>
                      )} */}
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
                      {/* {municipalityError && (
                        <p className="text-red-600  flex justify-center ml-20">
                          {municipalityError}
                        </p>
                      )} */}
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
                      {/* {parishError && (
                        <p className="text-red-600  flex justify-center ml-20">
                          {parishError}
                        </p>
                      )} */}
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
                      {/* {sectorError && (
                        <p className="text-red-600  flex justify-center ml-20">
                          {sectorError}
                        </p>
                      )} */}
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
                      {/* {streetError && (
                        <p className="text-red-600  flex justify-center ml-20">
                          {streetError}
                        </p>
                      )} */}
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
                        error: buildingError,
                      })}
                      {/* {buildingError && (
                        <p className="text-red-600  flex justify-center ml-20">
                          {buildingError}
                        </p>
                      )} */}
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
                        error: homeNumberError,
                      })}
                      {/* {homeNumberError && (
                        <p className="text-red-600  flex justify-center ml-20">
                          {homeNumberError}
                        </p>
                      )} */}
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

                      {/* {phoneError && (
                        <p className="text-red-600 flex justify-center ml-20">
                          {phoneError}
                        </p>
                      )} */}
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
                      {/* {movilError && (
                        <p className="text-red-600  flex justify-center ml-20">
                          {movilError}
                        </p>
                      )} */}
                    </div>
                  </div>

                  <div
                    id="current3"
                    className={currentStep === 3 ? "visible" : "hidden"}
                  >
                    <div className=" container flex flex-col p-4 items-center justify-center">
                      <div className="mx-52">
                        <div className="  relative items-start justify-center w-full top-0 ">
                          <div className="text-xs sm:text-2xl md:text-2xl flex justify-center text-slate-600 font-montserrat mx-auto md:ml-16 lg:ml-5 my-2 ">
                            Datos de la Empresa, Ente u Organización
                          </div>
                          <div className=" mx-48 md:mx-12">
                            <label
                              htmlFor="message"
                              className="block mb-2 text-xs sm:text-xl md:text-xl font-montserrat  text-slate-600 darktext-slate-600"
                            >
                              Objeto de la Empresa, Ente u Organización
                            </label>
                            <div className="container">
                              <textarea
                                id="message"
                                name="purpose_company"
                                value={objectSignature}
                                onChange={handleObjectSignatureChange}
                                placeholder="Objeto de la Empresa, Ente u Organización"
                                className="flex p-2.5 text-xs sm:text-2xl md:text-2xl mx-auto colorInput bg-opacity-30 bg-stone-400 placeholder:text-gray-400 w-[19rem] sm:w-[35rem] sm:h-[12rem] md:w-[60rem] md:h-[12rem] h-[8rem] resize-none rounded-sm focus:outline-4 focus:outline-neutral-500 font-medium text-blue-900"
                              ></textarea>
                              {objectSignatureError && (
                                <p className="text-red-600  flex mt-2 justify-center text-xs sm:text-base md:text-base sm:ml-20 md:ml-20">
                                  {objectSignatureError}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="text-xs sm:text-2xl md:text-2xl flex justify-center text-slate-600 font-montserrat mx-auto md:ml-16 lg:ml-5  my-3">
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
                                  <th
                                    scope="col"
                                    className="px-6 py-3 text-xs sm:text-base md:text-base"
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
                                    <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base">
                                      {doc.name_mercantile}
                                    </td>
                                    <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base">
                                      <div
                                        className="max-w-[140px] truncate"
                                        title={doc.filename}
                                      >
                                        {doc.filename}
                                      </div>
                                    </td>
                                    <td className="px-2 py-2">
                                      <button
                                        className="buttons h-10 w-10 sm:h-10 sm:w-10 md:h-10 md:w-10"
                                        onClick={() =>
                                          handleRemoveDocument(index)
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
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <table className=" mx-auto w-auto sm:hidden md:hidden text-left  rtl:text-center text-sm  text-white-fff dark:text-white-fff">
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
                                  <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base">
                                    {doc.name_mercantile}
                                  </td>
                                  <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500 text-xs sm:text-base md:text-base">
                                    <div
                                      className="max-w-[140px] truncate"
                                      title={doc.filename}
                                    >
                                      {doc.filename}
                                    </div>
                                  </td>
                                  <td className="px-2 py-2">
                                    <button
                                      className="buttons h-10 w-10 sm:h-10 sm:w-10 md:h-10 md:w-10"
                                      onClick={() =>
                                        handleRemoveDocument(index)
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
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <div className=" flex justify-start mx-48">
                            <a
                              onClick={getModalDocuments}
                              className="text-white bg-slate-500 font-medium rounded-full text-xs sm:text-sm md:text-sm px-2 py-2.5 text-center mt-2 cursor-pointer"
                            >
                              <b>Añadir Registro</b>
                            </a>
                          </div>
                          {documentsError && (
                            <p className="text-red-600  mt-2 flex justify-center text-xs sm:text-base md:text-base sm:ml-20 md:ml-20">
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
                    id="current4"
                    className={currentStep === 4 ? "visible" : "hidden"}
                  >
                    <div className=" container flex flex-col p-2 sm:p-8 md:p-8 items-center justify-center">
                      <div className="mx-52  ">
                        <div className=" relative items-start justify-center w-full top-1 ">
                          <div className="text-xs sm:text-2xl md:text-2xl flex justify-center text-slate-600 font-montserrat mx-auto md:ml-16 lg:ml-5 my-2 ">
                            Junta Directiva
                          </div>
                          <div className="hidden sm:block md:block">
                            <table className="container  sm:mr-8 mt-8  w-full text-sm text-left  rtl:text-center text-white-fff dark:text-white-fff">
                              <thead className=" text-base text-white-fff bg-slate-500 ">
                                <tr>
                                  <th scope="col" className="px-4 py-3">
                                    #
                                  </th>
                                  <th scope="col" className="px-4 py-3">
                                    RIF
                                  </th>
                                  <th scope="col" className="px-4 py-3">
                                    Contribuyente
                                  </th>
                                  <th scope="col" className="px-4 py-3">
                                    Ocupación
                                  </th>
                                  <th scope="col" className="px-2 py-3">
                                    <FontAwesomeIcon icon={faEllipsis} />
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {representatives.map((doc, index) => (
                                  <tr
                                    key={index}
                                    className=" bg-white border-b dark:bg-white  hover:bg-gray-50 "
                                  >
                                    <th
                                      scope="row"
                                      className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500"
                                    >
                                      {index + 1}
                                    </th>
                                    <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                      {doc.rif}
                                    </td>
                                    <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                      {doc.name}
                                    </td>
                                    <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                      {doc.occupationStr}
                                    </td>
                                    <td className="flex py-2 ">
                                      <button
                                        className="trash mr-2"
                                        onClick={() =>
                                          handleRemoveRepresentative(index)
                                        }
                                      >
                                        <FontAwesomeIcon
                                          icon={faTrash}
                                          className="text-white ml-0.2 "
                                        />
                                      </button>

                                      <button
                                        className="edit "
                                        onClick={(e) => {
                                          e.preventDefault();
                                          handleEditRepresentative(doc, index);
                                        }}
                                      >
                                        <FontAwesomeIcon
                                          icon={faPenToSquare}
                                          className="text-white ml-0.5 "
                                        />
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          <table className=" sm:hidden md:hidden container  sm:mr-8 md:mr-80 mt-8  w-full text-sm text-left  rtl:text-center text-white-fff dark:text-white-fff">
                            <thead className="  sm:text-base md:text-base text-xs text-white-fff bg-slate-500 ">
                              <tr>
                                {/* <th scope="col" className="px-2 py-2">
                                  #
                                </th> */}
                                <th scope="col" className="px-2 py-2">
                                  RIF
                                </th>
                                <th scope="col" className="px-2 py-2">
                                  Contribuyente
                                </th>
                                <th scope="col" className="px-2 py-2">
                                  Ocupación
                                </th>
                                {/* <th scope="col" className="px-2 py-2">
                                  <FontAwesomeIcon icon={faEllipsis} />
                                </th> */}
                              </tr>
                            </thead>
                            <tbody>
                              {representatives.map((doc, index) => (
                                <tr
                                  key={index}
                                  className=" bg-white border-b dark:bg-white sm:text-base md:text-base text-xs  hover:bg-gray-50 "
                                >
                                  {/* <th
                                    scope="row"
                                    className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500"
                                  >
                                    {index + 1}
                                  </th> */}
                                  <td className="px-0 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                    {doc.rif}
                                  </td>
                                  <td className="px-2 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                    <div className="max-w-[100px] truncate">
                                      {doc.name}
                                    </div>
                                  </td>
                                  <td className="px-0 py-2 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                    {doc.occupationStr}
                                  </td>
                                  {/* <td className="flex py-2 -px-1 ">
                                    <button
                                      className="trash mr-2"
                                      onClick={() =>
                                        handleRemoveRepresentative(index)
                                      }
                                    >
                                      <FontAwesomeIcon
                                        icon={faTrash}
                                        className="text-white ml-0.2 "
                                      />
                                    </button>

                                    <button
                                      className="edit "
                                      onClick={(e) => {
                                        e.preventDefault();
                                        handleEditRepresentative(doc, index);
                                      }}
                                    >
                                      <FontAwesomeIcon
                                        icon={faPenToSquare}
                                        className="text-white ml-0.5 "
                                      />
                                    </button>
                                  </td> */}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          <div className=" flex justify-start mx-2 sm:mx-0 md:mx-0 sm:mt-10 md:mt-10">
                            <a
                              onClick={getModalRepresentative}
                              className="text-white bg-slate-500 font-medium rounded-full text-xs sm:text-base md:text-base  px-2 py-2.5 text-center mt-2 cursor-pointer"
                            >
                              <b>Añadir Registro</b>
                            </a>
                          </div>
                          {representativesError && (
                            <p className="text-red-600  mt-5 flex justify-center text-xs sm:text-base md:text-base sm:ml-20 md:ml-20 ">
                              {representativesError}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {currentStep === 4 && (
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
                        if (typeof rif !== "string" || !rif.trim()) {
                          setRifError("Debe llenar el campo Rif.");
                          return; // Evita que el usuario avance si hay errores
                        }
                        setRifError("");

                        if (!rif.trim()) {
                          setRifError("El RIF es obligatorio.");
                          return;
                        }
                        if (rifError.trim()) {
                          setRifError("El RIF ya se encuentra verificado");
                          return; // Evita que el usuario avance si hay errores
                        }
                        if (!regex.test(rif)) {
                          setRifError(
                            "El RIF debe comenzar con J, G o C seguido de 9 números."
                          );
                          return;
                        }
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
                  <div className="flex  justify-between mb-10 -mt-8">
                    <div className="flex justify-end ml-4 ">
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
                            handleNext();
                          }}
                        >
                          <p className="flex-1 justify-end text-xs sm:text-base md:text-base">
                            <b>SIGUIENTE</b>
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {currentStep === 3 && (
                  <div className="flex  justify-between mb-6 -mt-8">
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
                            // Validación para currentStep === 2

                            if (!objectSignature) {
                              setObjectSignatureError(
                                "Debe llenar el campo de Objeto de la Empresa, Ente u Organización."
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
                            // setShowModal(true);
                          }}
                        >
                          <p className="flex-1 justify-end text-xs sm:text-base md:text-base">
                            <b>SIGUIENTE</b>
                          </p>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {currentStep === 4 && (
                  <div className="flex  justify-between mb-6 -mt-8">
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
                            // Validación para currentStep === 2
                            if (representatives.length === 0) {
                              setRepresentativesError(
                                "Debe cargar los Documentos de Junta Directiva."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setRepresentativesError("");
                            const hasChecked = representatives.some(
                              (item) => item.check === true
                            );
                            const hasBoardMember = representatives.some(
                              (item) => item.ocupation === "Miembro de la Junta"
                            );
                            if (!hasBoardMember) {
                              setRepresentativesError(
                                "Debe cargar un Miembro de la Junta."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setRepresentativesError("");
                            if (!hasChecked) {
                              setRepresentativesError(
                                "Debe marcar por lo menos a un Representante."
                              );
                              return; // Evita que el usuario avance si hay errores
                            }
                            setRepresentativesError("");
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
          </div>
        </form>
        <ModalRepresentative
          isVisible={showModalRepresentative}
          onClose={() => setShowModalRepresentative(false)}
          onAddRepresentative={handleAddRepresentative}
          representatives={representatives}
          taxpayer={taxpayer}
        />

        <ModalRepresentativeEdit
          isVisible={showModalRepresentativeEdit}
          onClose={() => setShowModalRepresentativeEdit(false)}
          onEditRepresentative={handleRepresentativeEdit}
          representatives={representatives}
          taxpayer={taxpayer}
          representativeObj={selectedRepresentative}
          index={indexRepresentative}
        />
      </div>

      <FooterEn />
    </>
  );
}
