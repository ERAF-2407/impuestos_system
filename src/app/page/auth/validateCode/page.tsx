"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Townhall from "@/app/components/Townhall";
import Image from "next/image";
import FooterIn from "@/app/components/Footer/FooterIn";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot, faSpinner } from "@fortawesome/free-solid-svg-icons";
import React, { useContext } from "react";
import { GlobalContext } from "@/app/context/GlobalContext";
import { useRouter } from "next/navigation";
import jwt from "jsonwebtoken";
import { signIn } from "next-auth/react";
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

export default function ValidateCode() {
  useDocumentTitle("Verificación de Correo");

  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState<Townhall>();
  const [background, setBackground] = useState<Background>();

  const router = useRouter();
  const [code, setCode] = useState("");
  const { state, dispatch } = useContext(GlobalContext);
  const [error, setError] = useState("");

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
      email: state.value.email,
      db_name: db_instance,
      url: url,
    };

    const token = jwt.sign(data, `${secretKey}`);
    try {
      const response = await axios.post(`${url}/website/resend/code`, {
        token,
      });
      const res = JSON.parse(response.data.result);
      if (res.status) {
        setResendCooldown(60);
        setCodeWasResent(true);
      }
    } finally {
      setIsResending(false);
    }
  };

  const getEmail = () => {
    if (state.value === null) {
      router.push("/page/auth/login");
    } else if (!state.value) {
      router.push("/page/auth/login");
    } else {
      return state.value.email;
    }
  };

  const codeSubmit = async (event: any) => {
    setIsLoading(true);
    event.preventDefault();
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const db_instance = process.env.NEXT_PUBLIC_DB_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

    const data = {
      code: code,
      email: state.value.email,
      db_name: db_instance,
      url: url,
    };

    const token = jwt.sign(data, `${secretKey}`);
    try {
      const response = await axios.post(`${url}/website/validate/code/user`, {
        token,
      });
      const res = JSON.parse(response.data.result);
      if (res.status) {
        try {
          const data_password = jwt.decode(state.value.tokenRes);
          if (
            data_password &&
            typeof data_password !== "string" &&
            data_password.password
          ) {
            const password = data_password.password;
            const data = {
              email: state.value.email,
              password: password,
              db_name: db_instance,
              url: url,
            };

            const token = jwt.sign(data, `${secretKey}`);

            const response = await axios.post(
              `${url}/website/validate/user`,
              { token },
              {
                headers: {
                  "Content-Type": "application/json",
                },
              }
            );
            const res = JSON.parse(response.data.result);
            if (res.status) {
              try {

                const data = {
                  taxpayer_id: res.taxpayer_id
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(`${url}/website/get/is_retention`, {
                  token,
                });
                let params = res.params || {};
                if (result.status) {
                  params.is_retention = result.ret;
                }

                const resNext = await signIn("credentials", {
                  user_id: res.user_id,
                  fullname: res.fullname,
                  session_id: res.session_id,
                  csrf_token: res.csrf_token,
                  check: res.check as string,
                  email: res.email,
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
                }
                if (resNext?.ok) return router.push("/page/profile/create");
              } catch (error) {
                console.error(error);
              }
            } else {
              console.log("No existe el Usuario");
              setError("No existe el Usuario");
              setIsLoading(false);
            }
          } else {
            console.log(
              "data_password es null o no tiene la propiedad password"
            );
            setIsLoading(false);
          }
        } catch (error) {
          console.error(error);
          console.log(
            "La contraseña debe tener al menos 8 caracteres y no más de 16 caracteres."
          );
          setIsLoading(false);
        }
      } else {
        // Aquí es donde manejas el caso cuando el código es incorrecto
        // Suponiendo que el servidor devuelve un mensaje específico para este caso
        if (res.msg && res.msg.includes("Código incorrecto")) {
          console.log("El código ingresado no coincide con el enviado.");
          setError("El código ingresado no coincide con el enviado.");
          setIsLoading(false);
        } else {
          // Manejo de otros errores
          console.log(res.msg);
          setError(res.msg);
          setIsLoading(false);
        }
      }
    } catch (error) {
      // Manejo de errores de red o del servidor
      console.error(error);
      setError(
        "Ha ocurrido un error al verificar el código. Por favor, inténtalo de nuevo."
      );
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

  // Función para cerrar el modal
  const onClose = () => {
    setIsOpen(false);
  };
  return (
    <>
      <div className="flex flex-col relative mb-5 overflow-hidden">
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
            <div className="min-h-screen  bg-gray-200 bg-opacity-85">
              <div className="md:flex">
                <div className="pt-20 -mt-2 sm:w-1/2 sm:pt-20 sm:ml-44 md:pt-28 md:w-1/2 text-center  md:block sm:block text-blue-900">
                  <Townhall />
                </div>
                <div className="md:w-3/5 mx-9 sm:mx-16 md:mx-0 w-4/5 flex pt-1 sm:pt-2 md:pt-28 justify-center text-blue-900  ">
                  <div className="bg-blue-900 overflow-hidden bg-opacity-25 w-full md:w-3/5 h-auto pt-2 px-8 md:px-16 pb-2 rounded-3xl ms:w-3/5">
                    <div className="text-center pb-1 pt-1 sm:pb-10 sm:pt-10 md:pb-10  md:pt-10">
                      <h2 className="text-sm md:text-3xl sm:text-xl font-semibold mb-2 ">
                        <b>Verificación de Correo</b>
                      </h2>
                    </div>
                    <div className="pb-2 sm:pb-8 md:pb-8">
                      <p className="mx-1 sm:mx-8 md:mx-8 rounded-full text-center bg-white-fff opacity-80 pt-1 pb-1   text-xs sm:text-base md:text-base">
                        Código de verificación enviado a {getEmail()}
                      </p>
                    </div>
                    <div className="px-2 sm:px-16 md:px-16">
                      <form onSubmit={codeSubmit}>
                        <div className="mb-1 sm:mb-5 md:mb-5">
                          <label className="mb-1 sm:mb-2 md:mb-2 sm:text-2xl md:text-2xl  block text-xl text-center font-semibold">
                            CÓDIGO
                          </label>
                          <input
                            className="bg-white-fff text-center opacity-80 placeholder:text-indigo-950 pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-950"
                            type="text"
                            value={code}
                            maxLength={6}
                            placeholder="Pega el código aquí"
                            onChange={(e) =>
                              setCode(e.target.value.toLocaleUpperCase())
                            }
                          />
                          {error && (
                            <p className="text-red-600 text-center">{error}</p>
                          )}
                          <p className="text-center mb-1 pt-2 text-xs md:text-base sm:text-base">
                            <b>
                              Nunca compartiremos su correo electrónico con
                              nadie más.
                            </b>
                          </p>
                        </div>
                        <div className="text-center justify-center flex flex-col sm:flex-row items-center gap-4">
                          <button
                            type="submit"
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
                      </form>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:mt-8  md:ml-60 ml-10 mt-8 sm:mt-8">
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
