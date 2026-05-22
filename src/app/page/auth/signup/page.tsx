"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Townhall from "@/app/components/Townhall";
import Image from "next/image";
import FooterIn from "@/app/components/Footer/FooterIn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEye,
  faEyeSlash,
  faLocationDot,
} from "@fortawesome/free-solid-svg-icons";
import jwt from "jsonwebtoken";
import { GlobalContext } from "@/app/context/GlobalContext";
import React, { useContext } from "react";
import fetchData from "@/app/components/FetchData";
import LoadingOverlay from "@/app/components/Loader";
import Carga from "@/app/components/Carga";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

type Townhall = {
  name: string;
  address: string;
  country: string;
  city: string;
  state: string;
};

type Background = {
  background_image: string;
};

export default function GetRegister() {
  useDocumentTitle("Registro de Usuario");

  const [isLoading, setIsLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordMatchError, setPasswordMatchError] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false); // Estado para controlar la visibilidad de la contraseña
  const [showPasswordConf, setShowPasswordConf] = useState(false); // Estado para controlar la visibilidad de la contraseña

  const [nameError, setNameError] = useState("");

  const [errorRes, setError] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [passwordConf, setPasswordConf] = useState("");
  const router = useRouter();
  const { dispatch } = useContext(GlobalContext);
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState<Townhall>();
  const [background, setBackground] = useState<Background>();

  const updateValue = (newValue: any) => {
    dispatch({ type: "UPDATE_VALUE", payload: newValue });
  };

  function validateName(name: any) {
    const regex = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]+$/;
    return regex.test(name);
  }

  const handleEmailBlur = () => {
    const emailRegex = /^[A-Za-z0-9Ññ._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!email || !emailRegex.test(email)) {
      setEmailError("Por favor ingresa un correo electrónico válido.");
    } else {
      setEmailError("");
    }
  };

  const handleNameBlur = () => {
    if (!name.trim()) {
      setNameError("Por favor ingresa un nombre y apellido.");
    } else if (!validateName(name)) {
      setNameError("Nombre inválido debido a caracteres no permitidos.");
    } else {
      setNameError("");
    }
  };

  const handlePasswordBlur = () => {
    if (!password || password.length < 8 || password.length > 16) {
      setPasswordError(
        "La contraseña debe tener al menos 8 caracteres y no más de 16 caracteres.",
      );
    } else {
      setPasswordError("");
    }
  };

  const handlePasswordConfBlur = () => {
    if (password !== passwordConf) {
      setPasswordMatchError("Las contraseñas no coinciden.");
    } else {
      setPasswordMatchError("");
    }
  };

  // Manejadores de onChange simplificados
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value.toLowerCase());
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value.toUpperCase());
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const handleConfirmPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setPasswordConf(e.target.value);
  };

  const validateForm = () => {
    let isValid = true;

    // Validación de email
    const emailRegex = /^[A-Za-z0-9Ññ._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!email || !emailRegex.test(email)) {
      setEmailError("Por favor ingresa un correo electrónico válido.");
      isValid = false;
    }

    // Validación de nombre
    if (!name.trim()) {
      setNameError("Por favor ingresa un nombre y apellido.");
      isValid = false;
    } else if (!validateName(name)) {
      setNameError("Nombre inválido debido a caracteres no permitidos.");
      isValid = false;
    }

    // Validación de contraseña
    if (!password || password.length < 8 || password.length > 16) {
      setPasswordError(
        "La contraseña debe tener al menos 8 caracteres y no más de 16 caracteres.",
      );
      isValid = false;
    }

    // Validación de confirmación de contraseña
    if (password !== passwordConf) {
      setPasswordMatchError("Las contraseñas no coinciden.");
      isValid = false;
    }

    return isValid;
  };

  // const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const email = event.target.value;
  //   setEmail(email);

  //   // Expresión regular que permite la "Ñ"
  //   const emailRegex = /^[A-Za-z0-9Ññ._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

  //   if (!email || !emailRegex.test(email)) {
  //     setEmailError("Por favor ingresa un correo electrónico válido.");
  //   } else {
  //     setEmailError(""); // Borra el error si la entrada es válida
  //   }
  // };

  // const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const name = event.target.value;

  //   if (!name.trim()) {
  //     setNameError("Por favor ingresa un nombre válido.");
  //   } else {
  //     setNameError(""); // Borra el error si la entrada es válida
  //   }

  //   setName(name); // Actualiza el estado del nombre
  // };

  // const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const password = event.target.value;

  //   // Validación de longitud de la contraseña
  //   if (!password || password.length < 8 || password.length > 16) {
  //     setPasswordError(
  //       "La contraseña debe tener al menos 8 caracteres y no más de 16 caracteres."
  //     );
  //   } else {
  //     setPasswordError(""); // Borra el error si la longitud es válida
  //   }
  // };

  // const handleConfirmPasswordChange = (
  //   event: React.ChangeEvent<HTMLInputElement>
  // ) => {
  //   const newConfirmPassword = event.target.value;

  //   // Verifica si las contraseñas coinciden después de actualizar el estado
  //   if (password !== newConfirmPassword) {
  //     setPasswordMatchError("Las contraseñas no coinciden.");
  //   } else {
  //     setPasswordMatchError(""); // Borra el error si las contraseñas coinciden
  //   }
  // };

  const createSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    // Limpiar errores previos
    setEmailError("");
    setNameError("");
    setPasswordError("");
    setPasswordMatchError("");
    setError("");

    // Validar el formulario
    if (!validateForm()) {
      setIsLoading(false);
      return;
    }

    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const db_instance = process.env.NEXT_PUBLIC_DB_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

    if (!email || !email.includes("@")) {
      setEmailError("Por favor ingresa un correo electrónico válido.");
      setIsLoading(false);
      return;
    }
    setEmailError("");

    if (!name.trim()) {
      setNameError("Por favor ingresa un nombre  y apellido.");
      setIsLoading(false);
      return;
    }
    setNameError(""); // Borra el error si la entrada es válida

    if (!password || password.length < 8 || password.length > 16) {
      setPasswordError(
        "La contraseña debe tener al menos 8 caracteres y no más de 16 caracteres.",
      );
      setIsLoading(false);
      return;
    }
    setPasswordError("");

    if (password !== passwordConf) {
      setPasswordMatchError("Las contraseñas no coinciden.");
      setIsLoading(false);
      return;
    }
    setPasswordMatchError("");

    if (validateName(name)) {
      setNameError("");
    } else {
      setNameError("Nombre inválido debido a caracteres no permitidos.");
      setIsLoading(false);
      return;
    }

    const data = {
      email: email,
      name: name,
      password: password,
      db_name: db_instance,
      url: url,
    };

    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await axios.post(
        `${url}/website/create/user`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const res = await JSON.parse(response.data.result);
      if (res.status) {
        if (res.redirect) {
          const tokenRes = jwt.sign({ password }, `${secretKey}`);
          updateValue({ email, tokenRes });
          setError("");
          setPasswordError("");
          setEmailError("");
          setPasswordMatchError("");
          router.push(res.redirect);
          setIsLoading(false);
        }
      } else {
        setPasswordError("");
        setEmailError("");
        setPasswordMatchError("");
        setError(res.error);
        setIsLoading(false);
      }
    } catch (error) {
      setError(error as string);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const fetchBackground = async () => {
      const background = await fetchData(`${url}/website/get/background`, {});
      if (background.status) {
        setBackground(background.data);
      }
    };
    fetchBackground();
  }, [url]);

  useEffect(() => {
    const fetchTownhall = async () => {
      const result = await fetchData(`${url}/website/get/townhall`, {});
      if (result.status) {
        setTownhall(result.data);
      }
    };
    fetchTownhall();
  }, [url]);

  if (!townhall) {
    return <LoadingOverlay />;
  }
  if (!background) {
    return <LoadingOverlay />;
  }

  const backgroundImg = `data:image/png;base64,${background.background_image}`;

  return (
    <>
      <div className="flex flex-col relative mb-1 overflow-hidden">
        {isLoading && <Carga />}

        <div className="flex-grow">
          <div id="hall_image_signup">
            {background && (
              <Image
                src={backgroundImg}
                className="object-cover z-[-20] h-full w-full"
                layout="fill"
                alt="Fondo alcadia"
              />
            )}
            <div className="min-h-screen pt-1 bg-gray-200 bg-opacity-85">
              <div className="md:flex ">
                <div className="pt-20 -mt-2 sm:w-1/2 sm:pt-20 sm:ml-44 md:pt-28 md:w-1/2 text-center  md:block sm:block text-blue-900">
                  <Townhall />
                </div>
                <div className="md:w-3/5 mx-9 sm:mx-16 md:mx-0 w-4/5 flex pt-1 sm:pt-2 md:pt-28 justify-center text-blue-900  ">
                  <div className="bg-blue-900 overflow-hidden bg-opacity-25 w-full md:w-3/5 h-auto pt-2 px-8 md:px-16 pb-2 rounded-3xl ms:w-3/5">
                    <div className="text-center pb-2">
                      <h2 className="text-sm md:text-3xl sm:text-xl font-semibold mb-2">
                        <b>Registro de usuario</b>
                      </h2>
                    </div>
                    <form onSubmit={createSubmit}>
                      <div className="mb-2 sm:mb-5 md:mb-5">
                        <label className="pl-4 block text-xs md:text-base sm:text-base">
                          CORREO ELECTRÓNICO
                        </label>
                        <input
                          className="colorInput opacityInput placeholder:text-sm sm:placeholder:text-base md:placeholder:text-base placeholder:text-slate-400 pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                          type="email"
                          value={email}
                          placeholder="juanCha@gmail.com"
                          onChange={handleEmailChange}
                          onBlur={handleEmailBlur}
                        />
                        {emailError && (
                          <p className="text-red-600 text-center text-xs sm:text-base md:text-base">
                            {emailError}
                          </p>
                        )}
                      </div>
                      <div className="mb-2 sm:mb-5 md:mb-5">
                        <label className="pl-4 block text-xs md:text-base sm:text-base">
                          NOMBRE Y APELLIDO
                        </label>
                        <input
                          className="colorInput opacityInput placeholder:text-slate-400  placeholder:text-sm sm:placeholder:text-base md:placeholder:text-base pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                          type="text"
                          value={name}
                          placeholder="Juan Cha"
                          onChange={handleNameChange}
                          onBlur={handleNameBlur}
                        />
                        {nameError && (
                          <p className=" text-red-600 text-center text-xs sm:text-base md:text-base">
                            {nameError}
                          </p>
                        )}
                      </div>
                      <div className="mb-2 sm:mb-5 md:mb-5">
                        <label className="pl-4 block text-xs md:text-base sm:text-base">
                          CONTRASEÑA
                        </label>
                        <div className="relative">
                          <input
                            className="colorInput opacityInput placeholder:text-slate-400 placeholder:text-sm sm:placeholder:text-base md:placeholder:text-base pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            placeholder="Contraseña (8-16 caracteres)"
                            onChange={handlePasswordChange}
                            onBlur={handlePasswordBlur}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-indigo-950 focus:outline-none"
                          >
                            <FontAwesomeIcon
                              icon={showPassword ? faEyeSlash : faEye}
                            />
                          </button>
                          </div>
                          {passwordError && (
                            <p className="text-red-600 text-center text-xs sm:text-base md:text-base">
                              {passwordError}
                            </p>
                          )}
                      </div>
                      <div className="mb-2 sm:mb-5 md:mb-5">
                        <label className="pl-4 block text-xs md:text-base sm:text-base">
                          CONFIRMAR CONTRASEÑA
                        </label>
                        <div className="relative">
                          <input
                            className="colorInput opacityInput placeholder:text-slate-400 placeholder:text-sm sm:placeholder:text-base md:placeholder:text-base pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                            type={showPasswordConf ? "text" : "password"}
                            value={passwordConf}
                            placeholder="Confirma tu contraseña"
                            onChange={handleConfirmPasswordChange}
                            onBlur={handlePasswordConfBlur}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowPasswordConf(!showPasswordConf)
                            }
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-indigo-950 focus:outline-none"
                          >
                            <FontAwesomeIcon
                              icon={showPasswordConf ? faEyeSlash : faEye}
                            />
                          </button>
                        </div>
                      </div>

                      {passwordMatchError && (
                        <p className="error-text text-red-600 text-center text-xs md:text-base sm:text-base ">
                          {passwordMatchError}
                        </p>
                      )}
                      {errorRes && (
                        <p className="error-text text-red-600 text-center text-xs md:text-base sm:text-base">
                          {errorRes}
                        </p>
                      )}
                      <div className="text-center justify-center flex-auto">
                        <button
                          type="submit"
                          className="w-2/9 py-2 px-4 bg-red-500 hover:bg-red-550 text-white font-poppins rounded-3xl"
                        >
                          <p className=" flex-1 text-xs md:text-base sm:text-base">
                            <b>REGISTRARSE</b>
                          </p>
                        </button>
                      </div>
                      <div className="text-center mb-1 pt-2 text-xs md:text-base sm:text-base">
                        <div>
                          <a href="/page/auth/login">¿ Ya tiene una cuenta ?</a>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
              <div className="lg:mt-8  md:ml-60 ml-10 mt-4 sm:mt-8">
                <ul className="flex flex-wrap items-center   text-sm font-montserrat text-blue-900 sm:mt-0">
                  <div className="flex justify-center items-center">
                    {/* Contenedor centrado */}
                    <FontAwesomeIcon icon={faLocationDot} size="2xl" />
                  </div>
                  <li>
                    <div className="flex text-xs  md:text-base text-blue-900 sm:text-start ">
                      <div className="flex flex-col -mb-auto ml-2 ">
                        <p>{townhall.address}</p>
                        <p>
                          {townhall.city}, {townhall.state}, {townhall.country}
                        </p>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
      <FooterIn />
    </>
  );
}
