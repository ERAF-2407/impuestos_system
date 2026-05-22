"use client";

import { FormEvent, useState, useEffect } from "react";
import Townhall from "@/app/components/Townhall";
import FooterIn from "@/app/components/Footer/FooterIn";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  faCircleExclamation,
  faLocationDot,
  faEye,
  faEyeSlash,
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

export default function GetLogin() {
  useDocumentTitle("Iniciar Sesión");

  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [showPassword, setShowPassword] = useState(false); // Estado para controlar la visibilidad de la contraseña

  const [error, setError] = useState("");
  const router = useRouter();
  const { dispatch } = useContext(GlobalContext);
  const updateValue = (newValue: any) => {
    dispatch({ type: "UPDATE_VALUE", payload: newValue });
  };
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState<Townhall>();
  const [background, setBackground] = useState<Background>();

  // const handleEmailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const email = event.target.value;
  //   if (!email || !email.includes("@")) {
  //     setEmailError("Por favor ingresa un correo electrónico válido.");
  //   } else {
  //     setEmailError(""); // Borra el error si la entrada es válida
  //   }
  // };

  // const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const password = event.target.value;
  //   if (!password || password.length < 8 || password.length > 16) {
  //     setPasswordError(
  //       "La contraseña debe tener al menos 8 caracteres y no más de 16 caracteres."
  //     );
  //   } else {
  //     setPasswordError(""); // Borra el error si la entrada es válida
  //   }
  // };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();

    setEmailError("");
    setPasswordError("");
    setError("");

    const db_instance = process.env.NEXT_PUBLIC_DB_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password"));
    const email = String(formData.get("email"));

    // if (!email || !email.includes("@")) {
    //   setEmailError("Por favor ingresa un correo electrónico válido.");
    //   setIsLoading(false);
    //   return;
    // }

    // if (!password || password.length < 8 || password.length > 16) {
    //   setPasswordError(
    //     "La contraseña debe tener al menos 8 caracteres y no más de 16 caracteres."
    //   );
    //   setIsLoading(false);
    //   return;
    // }

    try {
      const data = {
        email: email,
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
        },
      );

      const res = await JSON.parse(response.data.result);

      if (res.status) {
        try {
          const data = {
            taxpayer_id: res.taxpayer_id,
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
            params: params ? JSON.stringify(params) : "{}",
          });

          if (resNext?.error) {
            if (resNext?.error === "check") {
              const tokenRes = jwt.sign({ password }, `${secretKey}`);
              updateValue({ email, tokenRes });
              return router.push("/page/auth/validateCode");
            }
            setError(resNext.error as string);
          } else if (resNext?.ok) {
            console.log(resNext);
            return router.push("/page/profile");
          }
        } catch (error) {
          console.error(error);
        }
      } else {
        setError(res.msj);
      }
    } catch (error) {
      console.error(error);
      setError("Usuario o contraseña incorrecta.");
    } finally {
      setIsLoading(false);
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
      <div className="flex flex-col  relative mb-5 overflow-hidden">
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
              <div className=" md:flex ">
                <div className="pt-20 -mt-2 sm:w-1/2 sm:pt-20 sm:ml-44 md:pt-28 md:w-1/2 text-center  md:block sm:block text-blue-900">
                  <Townhall />
                </div>
                <div className="md:w-3/5 mx-9 sm:mx-16 md:mx-0 w-4/5 flex pt-1 sm:pt-2 md:pt-28 justify-center text-blue-900  ">
                  <div className="bg-blue-900 overflow-hidden bg-opacity-25 w-full md:w-3/5 h-auto pt-2 px-8 md:px-16 pb-2 rounded-3xl ms:w-3/5 ">
                    <div className="text-center pb-2">
                      <h2 className="text-sm md:text-3xl sm:text-xl font-semibold mb-2">
                        <b>
                          Bienvenido
                          <br />
                          Inicia tu sesión
                        </b>
                      </h2>
                    </div>
                    <form onSubmit={handleSubmit}>
                      <div className="mb-5">
                        <label className="pl-4 block text-xs md:text-base sm:text-base ">
                          CORREO ELECTRÓNICO
                        </label>
                        <input
                          className="colorInput opacityInput placeholder:text-indigo-950 pl-2 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                          type="text"
                          name="email"
                          // onChange={handleEmailChange}
                        />
                        {emailError && (
                          <p className="text-red-600 text-center">
                            {emailError}
                          </p>
                        )}
                      </div>
                      <div className="mb-6">
                        <label className="pl-4 block text-xs md:text-base sm:text-base ">
                          CONTRASEÑA
                        </label>
                        <div className="relative">
                          <input
                            className="colorInput opacityInput placeholder:text-indigo-950 pl-4 pt-3 pb-3 w-full px-3 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 text-indigo-950"
                            type={showPassword ? "text" : "password"}
                            name="password"
                            // onChange={handlePasswordChange}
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
                          <p className="text-red-600 text-center ">
                            {passwordError}
                          </p>
                        )}
                        {error && (
                          <p className="text-red-600 text-center pt-4">
                            {error}
                          </p>
                        )}
                      </div>
                      <div className="flex text-center mb-4">
                        <a
                          href="/page/auth/signup"
                          className="w-1/2 flex-auto text-xs md:text-base sm:text-base "
                        >
                          ¿No tiene una cuenta?
                        </a>
                        <a
                          href="/page/auth/resetPassword"
                          className="w-1/2 flex-auto text-xs md:text-base sm:text-base "
                        >
                          Restablecer contraseña
                        </a>
                      </div>
                      <div className="text-center justify-center flex-auto">
                        <button
                          type="submit"
                          className="w-2/9 py-2 px-4 bg-red-500 hover:bg-red-550 text-white font-poppins rounded-3xl"
                        >
                          <p className=" flex-1 text-xs md:text-base sm:text-base ">
                            <b>INICIAR SESIÓN</b>
                          </p>
                        </button>
                      </div>
                    </form>
                    <div className="text-center justify-center flex-auto py-2">
                      <button
                        onClick={redirectAdmin}
                        className="w-2/9 py-2 px-4 bg-blue-900 hover:bg-red-550 text-white font-poppins rounded-3xl"
                      >
                        <p className=" flex-1 text-xs md:text-base sm:text-base ">
                          <b>USUARIO ADMINISTRATIVO</b>
                        </p>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:mt-8  md:ml-60 ml-10 mt-10">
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
