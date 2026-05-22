import React, { useState, useEffect } from "react";
import { renderInput } from "@/app/components/RenderField";
import axios from "axios";
import jwt from "jsonwebtoken";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSquare, faCheckSquare } from "@fortawesome/free-solid-svg-icons";
import fetchData from "../FetchData";
import Carga from "../Carga";

const ModalRepresentative = ({
  isVisible,
  onClose,
  onAddRepresentative,
  representatives,
  taxpayer,
}) => {
  const [rif, setRif] = useState("");
  const [origen, setOrigen] = useState("");
  const [identidad, setIdentidad] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [ocupation, setOcupation] = useState("");
  const [representative, setRepresentative] = useState(false);
  // const [taxpayerId, setTaxpayerId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [rifError, setRifError] = useState("");
  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [ocupationError, setOcupationError] = useState("");
  const [identityError, setIdentityError] = useState("");
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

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
      setPhoneError(
        "Número inválido. Solo se permiten números con prefijos válidos."
      );
      setPhoneError("");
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

  const handleRifChange = (event) => {
    const valor = event.target.value;
    setRif(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setRifError("");
    }
  };
  const handleRifBlur = async (event) => {
    const value = event.target.value.toUpperCase();
    const regex = /^[VE]\d{9}$/;
    if (!regex.test(value)) {
      setRifError("El RIF debe comenzar con V o E seguido de 9 números.");
      // setRif(""); // Borra el valor si no cumple con el formato
      setOrigen("");
      setIdentidad("");
      setEmail("");
      setName("");

      return;
    }

    if (!value.trim()) {
      setRifError("El RIF es obligatorio.");
      return;
    }
    const rifChecked = representatives.some((item) => item.rif === rif);
    if (rifChecked) {
      setRifError("Ya se encuentra registrado este Rif.");
      setOrigen("");
      setIdentidad("");
      setEmail("");
      setName("");

      return;
    }
    // Si el RIF es válido, limpiamos el error y asignamos valores
    setRifError(""); // Borra el mensaje de error si es válido
    setRif(value); // Guarda el valor en el estado
    if (regex.test(value)) {
      const data = {
        rif: value, // Usamos el value actual, no rif del estado
      };

      const token = jwt.sign(data, secretKey); // secretKey sin template string

      const response = await axios.post(
        `${url}/website/get/representative/taxpayer`, // Corregido comillas
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      console.log(typeof response.data.result);
      console.log("Respuesta de la API:", response.data);
      const responData = JSON.parse(response.data.result);
      console.log(responData);

      // Procesamos la respuesta
      if (responData.status && responData.taxpayer) {
        const taxpayer = responData.taxpayer;
        setName(taxpayer.name || taxpayer.user_id?.name || "");
        setEmail(taxpayer.email || "");
      } else {
        setEmail("");
        setName("");
        console.log("No se encontró el taxpayer o respuesta inválida");
      }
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
      setIdentidad("");
      setEmail("");
      setName("");
    }
  };

  const handleNameChange = (event) => {
    setName(event.target.value.toUpperCase());
  };
  const handleOriginChange = (event) => {
    setOrigen(event.target.value);
  };
  const handleIdentityChange = (event) => {
    setIdentidad(event.target.value);
  };
  const handleEmailChange = (event) => {
    const valor = event.target.value;
    setEmail(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setEmailError("");
    }
  };
  const handlePhoneChange = (event) => {
    const valor = event.target.value;
    setPhone(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setPhoneError("");
    }
  };
  const handleOcupationChange = (event) => {
    const valor = event.target.value;
    if (valor === "representative") {
      setRepresentative(true);
    }
    setOcupation(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setOcupationError("");
    }
  };
  const handleRepresentativeChange = (event) => {
    setRepresentative(event.target.checked);
    console.log(event.target.checked);
  };

  useEffect(() => {
    setRif("");
    setName("");
    setOrigen("");
    setIdentidad("");
    setEmail("");
    setPhone("");
    setOcupation("");
    setRepresentative(false);
    setIdentityError("");
    if (taxpayer) {
      if (representatives.length === 0) {
        setRif(taxpayer.rif);
        switch (taxpayer.origin) {
          case "V":
            setOrigen("Venezolano");
            break;
          case "E":
            setOrigen("Extranjero");
            break;
          default:
            setOrigen("");
        }
        // setOrigen(taxpayer.origin);
        setIdentidad(taxpayer.identity);
        setName(taxpayer.name);
        setEmail(taxpayer.email);
      }
    }
  }, [taxpayer, representatives]);

  const handleAddRepresentative = async () => {
    setIsLoading(true);

    // Validaciones
    if (typeof rif !== "string" || !rif.trim()) {
      setRifError("Debe llenar el campo Rif.");
      setIsLoading(false);
      return;
    }
    setRifError("");

    if (typeof name !== "string" || !name.trim()) {
      setNameError("Debe llenar el campo Contribuyente.");
      setIsLoading(false);
      return;
    }
    setNameError("");

    if (typeof email !== "string" || !email.trim()) {
      setEmailError("Debe llenar el campo del Correo.");
      setIsLoading(false);
      return;
    }
    setEmailError("");

    if (typeof phone !== "string" || !phone.trim()) {
      setPhoneError("Debe llenar el campo del Telefono.");
      setIsLoading(false);
      return;
    }
    setPhoneError("");

    if (typeof ocupation !== "string" || !ocupation.trim()) {
      setOcupationError("Debe seleccionar una Ocupacion.");
      setIsLoading(false);
      return;
    }
    setOcupationError("");

    // Validación de identidad
    const identityNum = parseInt(identidad, 10);
    if (isNaN(identityNum) || identityNum < 99999) {
      setIdentityError("Se ha producido un error, el formulario no se ha enviado.");
      setIsLoading(false);
      return;
    }
    setIdentityError("");

    // Si todas pasan, proceder
    onAddRepresentative(
      name.toUpperCase(),
      rif,
      origen,
      identidad,
      email,
      phone,
      ocupation,
      representative,
      representative
    );
    setRif("");
    setName("");
    setOrigen("");
    setIdentidad("");
    setEmail("");
    setPhone("");
    setOcupation("");
    setRepresentative(false);
    setIsLoading(false);
    onClose();
  };

  if (!isVisible) return null;

  return (
    <>
      {isLoading && <Carga />}
      <div
        className="
  flex justify-center items-center
  h-screen fixed top-0 left-0 w-full
  bg-gray-100 bg-opacity-30 backdrop-blur-sm
  z-[1000]
  px-4 py-8
"
      >
        <div className="modal rounded-3xl">
          <div
            id="modal_representative"
            className="p-6 bg-opacity-60 modal_declaration border round-modal shadow-2xl dark:border-bg-gray-900 relative"
          >
            <button
              className="absolute top-0 right-0 m-4  bg-transparent text-blue-900 font-bold md:py-2 md:px-4 sm:py-2 sm:px-4 py-1 px-2 rounded hover:bg-red-500 hover:text-white *: hover:rounded-full text-xs md:text-base
                sm:text-base  "
              onClick={() => {
                setEmail("");
                setName("");
                setRif("");
                setOcupation("");
                setPhone("");
                setPhoneError("");
                setNameError("");
                setEmailError("");
                setOcupationError("");
                setIdentityError("");
                setOrigen("");
                setRepresentative("");
                setIdentidad("");
                onClose();
              }}
            >
              X
            </button>
            <div>
              <h5 className="mb-10 sm:text-2xl md:text-2xl text-xs font-bold text-center tracking-tight dark:text-slate-500 text-slate-500">
                Registro de Representante Legal
              </h5>
              <div className="mx-2 sm:mx-20 md:mx-20">
                {renderInput({
                  label: "RIF",
                  name: "rif",
                  value: rif,
                  onChange: (e) => {
                    // Limitar a 10 caracteres máx
                    if (e.target.value.length <= 10) {
                      handleRifChange(e);
                    }
                  },
                  onBlur: handleRifBlur,
                  readOnly: true ? representatives.length === 0 : false,
                  type: "text",
                  uppercase: false,
                  required: true,
                  error: rifError,
                  placeholder: "V000000000 ó E000000000",
                })}
                {/* {rifError && (
                  <p className="text-red-600 flex justify-center mx-12 md:ml-20 sm:ml-20 sm:text-xl md:text-xl text-xs">
                    {rifError}
                  </p>
                )} */}
                {renderInput({
                  label: "Origen",
                  name: "origin",
                  value: origen,
                  // onChange: handleOriginChange,
                  readOnly: true,
                  type: "text",
                  uppercase: false,
                  required: true,
                })}
                {renderInput({
                  label: "Identidad",
                  name: "identity",
                  value: identidad,
                  // onChange: handleIdentityChange,
                  readOnly: true,
                  type: "text",
                  uppercase: false,
                  required: true,
                })}
                {renderInput({
                  label: "Nombre y Apellidos",
                  name: "name",
                  value: name,
                  onChange: handleNameChange,
                  readOnly: true ? representatives.length === 0 : false,
                  type: "text",
                  uppercase: false,
                  required: true,
                  error: nameError,
                })}
                {/* {nameError && (
                  <p className="text-red-600 flex justify-center mx-10  md:ml-20 sm:ml-20 sm:text-xl md:text-xl text-xs ">
                    {nameError}
                  </p>
                )} */}
                {renderInput({
                  type: "email",
                  label: "Correo",
                  name: "email",
                  value: email,
                  onChange: handleEmailChange,
                  readOnly: true ? representatives.length === 0 : false,
                  placeholder: "ejemplo@dominio.com",
                  // pattern: "[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$",
                  uppercase: false,
                  required: true,
                  error: emailError,
                })}
                {/* {emailError && (
                  <p className="text-red-600 flex justify-center mx-10  md:ml-20 sm:ml-20 sm:text-xl md:text-xl text-xs">
                    {emailError}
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
                  <p className="text-red-600 flex justify-center mx-10  md:ml-20 sm:ml-20 sm:text-xl md:text-xl text-xs">
                    {phoneError}
                  </p>
                )} */}
                <div className="flex items-center mb-5">
                  <div className="w-1/3 text-left pr-5">
                    <label className="text-blue-900 sm:text-xl md:text-xl text-xs font-montserrat">
                      Ocupación
                    </label>
                  </div>
                  <div className="w-2/3">
                    <select
                      className="w-full sm:text-2xl md:text-2xl text-xs colorInput bg-opacity-30 bg-stone-400 placeholder:text-blue-900 pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                      name="ocupation"
                      value={ocupation}
                      onChange={handleOcupationChange}
                      disabled={false}
                      required={true}
                    >
                      <option value="" disabled>
                        Seleccione
                      </option>
                      <option value="representative">Representante</option>
                      <option value="member">Miembro de la Junta</option>
                    </select>
                  </div>
                </div>
                {ocupationError && (
                  <p className="text-red-600 flex justify-center  md:ml-20 sm:ml-20 sm:text-xl md:text-xl text-xs">
                    {ocupationError}
                  </p>
                )}
                <div className="flex items-center mb-5">
                  <div className="w-1/3 text-left pr-5">
                    <label className="text-blue-900 sm:text-xl md:text-xl text-xs font-montserrat">
                      Representante
                    </label>
                  </div>
                  <div className="w-2/3 flex items-center justify-center">
                    {/* <div
                      onClick={handleRepresentativeChange}
                      className="w-14 h-14 cursor-pointer flex items-center justify-center p-4 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                    >
                      {representative ? (
                        <FontAwesomeIcon icon={faSquare} className="w-6 h-6" />
                      ) : (
                        <FontAwesomeIcon
                          icon={faCheckSquare}
                          className="w-6 h-6"
                        />
                      )}
                    </div> */}

                    <label className="containers">
                      <input
                        type="checkbox"
                        name="check"
                        onChange={handleRepresentativeChange}
                        checked={representative}
                        disabled={true ? ocupation === "representative" : false}
                      />
                      <div className="checkmark"></div>
                    </label>

                    {/* <input
                      name="check"
                      type="checkbox"
                      checked={representative}
                      disabled={true ? ocupation === 'representative' : false}
                      className="w-10 h-10 text-blue-900 bg-blue-600 border-blue-600 rounded focus:ring-blue-600 dark:focus:ring-blue-900 dark:ring-offset-blue-800 focus:ring-2 dark:bg-blue-700 dark:border-blue-600"
                      onChange={handleRepresentativeChange}
                    /> */}
                  </div>
                </div>
              </div>
              <div className="flex justify-between mx-2 sm:mx-24 md:mx-24 mt-10">
                <button
                  type="button"
                  className="bg-red-500 opacity-80 hover:opacity-100 text-white sm:text-xl md:text-xl text-xs font-bold py-2 px-4 rounded-3xl"
                  onClick={handleAddRepresentative}
                >
                  Añadir
                </button>
                <button
                  className="bg-gray-300 sm:text-xl md:text-xl text-xs hover:bg-gray-400 dark:text-blue-900 text-gray-700 font-bold py-2 px-4 rounded-3xl ml-0"
                  onClick={() => {
                    setEmail("");
                    setName("");
                    setRif("");
                    setOcupation("");
                    setPhone("");
                    setPhoneError("");
                    setNameError("");
                    setEmailError("");
                    setOcupationError("");
                    setIdentityError("");
                    setOrigen("");
                    setRepresentative("");
                    setIdentidad("");
                    onClose();
                  }}
                >
                  Cerrar
                </button>
              </div>
              {identityError && (
                <p className="text-red-600 text-center mt-4">{identityError}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ModalRepresentative;
