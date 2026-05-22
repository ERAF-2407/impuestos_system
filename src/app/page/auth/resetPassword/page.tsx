"use client";

import { FormEvent, useState, useEffect } from "react";
import Townhall from "@/app/components/Townhall";
import FooterIn from "@/app/components/Footer/FooterIn";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  faCircleCheck,
  faCircleExclamation,
  faEye,
  faEyeSlash,
  faLocationDot,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import jwt from "jsonwebtoken";
import { GlobalContext } from "@/app/context/GlobalContext";
import React, { useContext } from "react";
import fetchData from "@/app/components/FetchData";
import LoadingOverlay from "@/app/components/Loader";
import axios from "axios";
import Carga from "@/app/components/Carga";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import { Code } from "@nextui-org/react";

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

export default function PasswordRecovery() {
  useDocumentTitle("Restablecer Contraseña");

  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // Estado para controlar la visibilidad de la contraseña
  const [showPasswordConf, setShowPasswordConf] = useState(false); // Estado para controlar la visibilidad de la contraseña
  const [passwordMatchError, setPasswordMatchError] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [nameError, setNameError] = useState("");
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [tokenRes, setTokenRes] = useState("");

  const [name, setName] = useState("");
  const [passwordConf, setPasswordConf] = useState("");
  const [error, setError] = useState("");
  const [errorToken, setErrorToken] = useState("");

  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);
  const [codeWasResent, setCodeWasResent] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const resendCode = async () => {
    if (resendCooldown > 0 || isResending) return;
    setIsResending(true);

    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const db_instance = process.env.NEXT_PUBLIC_DB_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

    const data = {
      email: email,
      db_name: db_instance,
      url: url,
    };

    const token = jwt.sign(data, `${secretKey}`);
    try {
      const response = await axios.post(`${url}/website/token_reset_password`, {
        token,
      });
      const res = JSON.parse(response.data.result);
      if (res.status) {
        const decoded = jwt.verify(res.token, `${secretKey}`);
        if (decoded && typeof decoded === "object") {
          setTokenRes(decoded.csrf_token);
          setResendCooldown(60);
          setCodeWasResent(true);
        }
      }
    } catch (error) {
      console.error("Error en reenvío:", error);
    } finally {
      setIsResending(false);
    }
  };

  const router = useRouter();
  const { dispatch } = useContext(GlobalContext);
  const updateValue = (newValue: any) => {
    dispatch({ type: "UPDATE_VALUE", payload: newValue });
  };
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState<Townhall>();
  const [background, setBackground] = useState<Background>();
  const [showModal, setShowModal] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();

    setEmailError("");
    setPasswordError("");
    setError("");

    // console.log(typeof event.currentTarget);

    const db_instance = process.env.NEXT_PUBLIC_DB_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password"));
    const email = String(formData.get("email"));
    // console.log(formData);

    // if (!email || !email.includes("@")) {
    //   setEmailError("Por favor ingresa un correo electrónico válido.");
    //   setIsLoading(false);
    //   return;
    // }

    try {
      const data = {
        email: email,
        db_name: db_instance,
        url: url,
      };

      const token = jwt.sign(data, `${secretKey}`);

      const response = await axios.post(
        `${url}/website/token_reset_password`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const res = JSON.parse(response.data.result);
      // console.log(res);

      if (res.status) {
        try {
          const data = jwt.verify(res.token, `${secretKey}`);
          if (typeof data === "object") {
            setIsLoading(false);
            setTokenRes(data.csrf_token);
            setName(data.fullname);
            // console.log(data);

            setStep(2);
            setIsLoading(false);

            return;
          }
        } catch (error) {
          console.error(error);
        }
      } else {
        setEmailError("El usuario no existe");
        setError(res.msj);
      }
    } catch (error) {
      console.error(error);
      setError("Ocurrió un error al validar el usuario.");
    } finally {
      setIsLoading(false);
      // console.log("ERROR POR QUE NO FUNCIONA");
    }
  };

  const handleSubmitRestPasword = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();

    const db_instance = process.env.NEXT_PUBLIC_DB_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password"));
    const email = String(formData.get("email"));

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


    try {
      const data = {
        email: email,
        password: password,
        db_name: db_instance,
        url: url,
      };

      const token = jwt.sign(data, `${secretKey}`);
      const response = await axios.post(
        `${url}/website/reset_password`,
        { token },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const res = JSON.parse(response.data.result);
      // console.log(res);
      if (res.status) {
        setIsLoading(true);
        router.push("/page/auth/login");
      } else {
        setPasswordError("El usuario no existe");
        setError(res.msj);
      }
    } catch (error) {
      console.error(error);
      setError("Ocurrió un error al actualizar la contraseña.");
    } finally {
      setIsLoading(false);
      // console.log("ERROR POR QUE NO FUNCIONA");
    }
  };

  const redirectAdmin = () => {
    setIsLoading(true);
    window.location.href = `${url}/web/login`;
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
  // Este efecto se ejecuta cada vez que cambia el estado de error
  useEffect(() => {
    if (error) {
      setIsOpen(true); // Si hay un error, abre el modal
    }
  }, [error]);

  if (!townhall) {
    return <LoadingOverlay />;
  }
  if (!background) {
    return <LoadingOverlay />;
  }

  const backgroundImg = `data:image/png;base64,${background.background_image}`;
  // Función para cerrar el modal
  const onClose = () => {
    setIsOpen(false);
  };

  return (
    <>
      <div className="flex flex-col relative mb-5 overflow-hidden">
        {isLoading && <Carga />}
        <div className="flex-grow-0">
          <div id="hall_image_login">
            {background && (
              <Image
                src={backgroundImg}
                className="object-cover z-[-20] h-full w-full"
                layout="fill"
                alt="Fondo alcadia"
              />
            )}

            <div className="min-h-screen pt-1 bg-gray-200 bg-opacity-85">
              <div className="md:flex">
                <div className="pt-20 -mt-2 sm:w-1/2 sm:pt-20 sm:ml-44 md:pt-28 md:w-1/2 text-center md:block sm:block text-blue-900">
                  <Townhall />
                </div>
                <div className="md:w-3/5 mx-9 sm:mx-16 md:mx-0 w-4/5 flex pt-1 sm:pt-2 md:pt-28 justify-center text-blue-900">
                  <div className="bg-blue-900 overflow-hidden bg-opacity-25 w-full md:w-3/5 h-auto pt-2 px-8 md:px-1.5 lg:px-16 pb-2 rounded-3xl ms:w-3/5">
                    {step === 1 && (
                      <>
                        <div className="text-center pb-2 md:mt-8 sm:mt-8">
                          <h2 className="text-sm md:text-lg lg:text-3xl sm:text-xl font-semibold mb-2">
                            <b>Recuperar contraseña</b>
                          </h2>
                        </div>
                        <form onSubmit={handleSubmit}>
                          <div className="mb-5 mt-4">
                            <label className="pl-4 block text-xs md:text-base sm:text-base">
                              CORREO ELECTRÓNICO
                            </label>
                            <input
                              className="colorInput opacityInput placeholder:text-gray-400 pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                              type="email"
                              name="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="Introduce tu correo electrónico"
                            />
                          </div>
                          <div className="text-center mb-4">
                            <div className="flex text-center mb-4">
                              <a
                                href="/page/auth/login"
                                className="w-1/2 flex-auto text-xs md:text-base sm:text-base "
                              >
                                Volver al Inicio de sesión
                              </a>
                            </div>
                            <button
                              type="submit"
                              className="w-2/9 py-2 px-4 bg-red-500 hover:bg-red-550 text-white font-poppins rounded-3xl"
                              onClick={() => {
                                if (
                                  typeof email !== "string" ||
                                  !email.trim()
                                ) {
                                  setEmailError(
                                    "Debe colocar un correo electronico.",
                                  );
                                  return; // Evita que el usuario avance si hay errores
                                }
                                setEmailError("");
                              }}
                            >
                              <p className="flex-1 text-xs md:text-sm lg:text-base sm:text-base">
                                <b>RECUPERAR CONTRASEÑA</b>
                              </p>
                            </button>
                          </div>
                          {emailError && (
                            <p className="text-red-600 text-center">
                              {emailError}
                            </p>
                          )}
                        </form>
                      </>
                    )}

                    {step === 2 && (
                      <div className="text-center">
                        <div className="text-center pb-2 md:mt-8 sm:mt-8">
                          <h2 className="text-sm md:text-lg lg:text-3xl sm:text-xl font-semibold mb-2">
                            <b>CÓDIGO</b>
                          </h2>
                          <p className="text-xs md:text-sm lg:text-base text-blue-900 mb-4">
                            {codeWasResent ? (
                              <>Código de verificación <b>reenviado</b> para restablecer su contraseña.</>
                            ) : (
                              <>Se ha enviado un correo electrónico con el código para restablecer su contraseña.</>
                            )}
                          </p>
                        </div>
                        
                        <div className="mb-4">
                          <input
                            type="text"
                            value={code}
                            onChange={(e) =>
                              setCode(e.target.value.toLocaleUpperCase())
                            }
                            className="colorInput opacityInput placeholder:text-slate-400 pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950 text-center"
                            placeholder="Pega el código aquí"
                            maxLength={6}
                          />
                          {errorToken && (
                            <p className="my-3 text-red-600 text-sm ">
                              {errorToken}
                            </p>
                          )}
                          <p className="text-center mb-1 pt-2 text-xs md:text-base sm:text-base text-blue-900">
                            <b>
                              Nunca compartiremos su correo electrónico con
                              nadie más.
                            </b>
                          </p>
                        </div>

                        <div className="text-center justify-center flex flex-col sm:flex-row items-center gap-4">
                          <button
                            onClick={() => {
                              if (code && code === tokenRes) {
                                setStep(3);
                              } else {
                                setErrorToken("Token Invalido");
                              }
                            }}
                            className="w-full sm:w-1/2 py-2 px-4 bg-red-500 hover:bg-red-550 text-white font-poppins rounded-3xl"
                          >
                            <p className="flex-1 text-xs sm:text-base md:text-base">
                              <b>ENVIAR</b>
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={resendCode}
                            disabled={resendCooldown > 0 || isResending}
                            className={`w-full sm:w-1/2 py-2 px-4 text-white font-poppins rounded-3xl transition-all ${resendCooldown > 0 || isResending
                              ? "bg-gray-400 cursor-not-allowed"
                              : "bg-[#2b4b7b] hover:bg-[#1a2e4c]"
                              }`}
                          >
                            <div className="flex items-center justify-center gap-2">
                              {isResending && <FontAwesomeIcon icon={faSpinner} spin />}
                              <b className="text-xs sm:text-base">
                                {resendCooldown > 0
                                  ? `REENVIAR CÓDIGO (${resendCooldown}S)`
                                  : "REENVIAR CÓDIGO"}
                              </b>
                            </div>
                          </button>
                        </div>
                        {codeWasResent && (
                          <p className="text-red-500 font-bold text-xs sm:text-base text-center mt-2 mb-4">
                            ¡Código reenviado! Revisa tu correo electrónico.
                          </p>
                        )}
                      </div>
                    )}
                    {step === 3 && (
                      <>
                        <div className="text-center pb-2 md:mt-2 sm:mt-8">
                          <h2 className="text-sm md:text-lg lg:text-3xl sm:text-xl font-semibold mb-2">
                            <b>Crear nueva contraseña</b>
                          </h2>
                        </div>
                        <form onSubmit={handleSubmitRestPasword}>
                          <div className="mb-5 mt-4">
                            <label className="pl-4 block text-xs md:text-base sm:text-base">
                              CORREO ELECTRÓNICO
                            </label>
                            <input
                              className="colorInput opacityInput placeholder:text-gray-400 pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                              type="email"
                              name="email"
                              value={email}
                              readOnly
                            />
                          </div>
                          <div className="mb-2 sm:mb-5 md:mb-5">
                            <label className="pl-4 block text-xs md:text-base sm:text-base">
                              NOMBRE Y APELLIDO
                            </label>
                            <input
                              className="colorInput opacityInput placeholder:text-slate-400 pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                              type="text"
                              value={name}
                              readOnly
                            />
                          </div>
                          <div className="mb-2 sm:mb-5 md:mb-5">
                            <label className="pl-4 block text-xs md:text-base sm:text-base">
                              NUEVA CONTRASEÑA
                            </label>
                            <div className="relative">
                              <input
                                className="colorInput opacityInput placeholder:text-slate-400 placeholder:text-sm sm:placeholder:text-base md:placeholder:text-base pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                                type={showPassword ? "text" : "password"}
                                id="password"
                                name="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Contraseña (8-16 caracteres)"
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
                              <p className="text-red-600 text-center text-xs sm:text-base md:text-xs">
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
                                onChange={(e) =>
                                  setPasswordConf(e.target.value)
                                }
                                placeholder="Confirma tu contraseña"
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
                            {passwordMatchError && (
                              <p className="error-text text-red-600 text-center text-xs md:text-xs sm:text-base ">
                                {passwordMatchError}
                              </p>
                            )}
                          </div>
                          <div className="flex text-center mb-4 mt-12">
                            <a
                              href="/page/auth/login"
                              className="w-1/2 flex-auto text-xs md:text-base sm:text-base"
                            >
                              Volver al Inicio de sesión
                            </a>
                          </div>
                          <div className="text-center justify-center flex-auto">
                            <button
                              type="submit"
                              // onClick={() => {
                              //   showToast.success(
                              //     "¡Su cambio de contraseña fue éxito!",
                              //     {
                              //       duration: 6000,
                              //       progress: true,
                              //       position: "top-center",
                              //       transition: "swingInverted",
                              //       icon: "",
                              //       sound: true,
                              //     }
                              //   );
                              // }}
                              className="w-2/9 py-2 px-4 bg-red-500 hover:bg-red-550 text-white font-poppins rounded-3xl"
                            >
                              <p className="flex-1 text-xs md:text-base sm:text-base">
                                <b>ACTUALIZAR CONTRASEÑA</b>
                              </p>
                            </button>
                          </div>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              </div>
              <div className="lg:mt-4   md:ml-60 ml-10 mt-10">
                <ul className="flex flex-wrap items-center text-sm font-montserrat text-blue-900 sm:mt-0">
                  <div className="flex justify-center items-center">
                    <FontAwesomeIcon icon={faLocationDot} size="2xl" />
                  </div>
                  <li>
                    <div className="flex text-xs md:text-base text-blue-900 sm:text-start">
                      <div className="flex flex-col -mb-auto ml-2">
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
