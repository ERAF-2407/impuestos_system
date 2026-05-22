"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import "flowbite";
import { useRouter } from "next/navigation";

import Login from "../Buttons/Login";
import Register from "../Buttons/Register";
import { useSession, signOut } from "next-auth/react";

import NavbarDrawer from "./NavbarDrawer";
import NavbarDrawerTwo from "./NavbarDrawerTwo";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPersonWalkingArrowRight,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import LoadingOverlay from "@/app/components/Loader";
import fetchData from "@/app/components/FetchData";
import Carga from "../Carga";

export default function Navbar() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [menuStates, setMenuStates] = useState({
    dropdownCuentas: false,
    dropdownTributarios: false,
  });
  const toggleMenuw = (menu) => {
    if (isMenuOpen) {
      setIsTransitioning(true); // Inicia la transición de cierre
    } else {
      setIsMenuOpen(true); // Abre el menú inmediatamente
    }
    setMenuStates((prev) => ({
      ...prev,
      [menu]: !prev[menu],
    }));
  };

  const handleTransitionEnd = () => {
    if (isTransitioning) {
      setIsMenuOpen(false); // Oculta el menú al finalizar la transición
      setIsTransitioning(false); // Restablece la transición
    }
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };
  const [isMenuOpens, setIsMenuOpens] = useState(false);

  const toggleMenus = () => {
    setIsMenuOpens(!isMenuOpens);
  };

  const { data: session } = useSession();

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState([]);

  useEffect(() => {
    if (townhall.length == 0) {
      const fetchTownhall = async () => {
        const result = await fetchData(`${url}/website/get/logo`, {});
        if (result?.status) {
          setTownhall(result.data);
        } else {
          // setIsLoading(true);
        }
      };
      fetchTownhall();
    }
  }, [url, townhall]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".relative")) {
        setMenuStates((prev) => ({ ...prev, dropdownTributarios: false }));
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Verifica si el clic fue fuera del menú y si está abierto
      if (!event.target.closest("#drawer-navigation") && isMenuOpens) {
        setIsTransitioning(true); // Inicia la transición de cierre

        setIsMenuOpens(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpens]);

  if (!townhall) {
    return <LoadingOverlay />;
  }
  const logoUrl = `data:image/png;base64,${townhall.logo}`;
  const secondLogoUrl = `data:image/png;base64,${townhall.second_logo}`;

  return (
    <>
      {isLoading && <Carga />}

      <nav className="bg-blue-900 justify-items-end flex-wrap z-50 top-0  w-full sticky ">
        <div className="w-full ml-2.5 xs:ml-0 md:ml-0 lg:ml-0 xl:ml-0 mx-auto px-4 sm:px-8 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center ">
              {session && <NavbarDrawer id="drawer-navigation" />}
              {!session && <NavbarDrawerTwo id="navbar-hamburger" />}
              <div className=" md:hidden sm:hidden ">
                <div className="flex space-x-2 mx-2.5  ">
                  <>
                    {!session && (
                      <>
                        <div className="flex -mx-2">
                          <div className="mx-1">
                            <Login />
                          </div>
                          <div>
                            <Register />
                          </div>
                        </div>
                      </>
                    )}
                    {session && (
                      <div className="relative inline-flex  -mx-2 sm:mx-auto md:mx-auto ">
                        <span
                          onClick={() => toggleMenuw("dropdownTributarios")}
                          className="text-white-fff p-0 border-b-2 border-transparent focus:border-b-4 focus:border-red-500 font-montserrat flex items-center cursor-pointer  ml-4 "
                        >
                          <div className="mr-2 sm:mr-0 md:mr-0">
                            <FontAwesomeIcon
                              icon={faUser}
                              className="mx-auto   text-xl md:text-base"
                            />
                          </div>
                          <div className="text-xs md:text-base max-w-[110px] overflow-hidden text-ellipsis whitespace-nowrap">
                            {session.user.fullname.toUpperCase()}
                          </div>
                          <div className="mx-0 mr-2">
                            <svg
                              className="ml-2 w-4 h-4 cursor-pointer  rounded-full"
                              aria-hidden="true"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="none"
                              viewBox="0 0 10 6"
                            >
                              <path
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="m1 1 4 4 4-4"
                              />
                            </svg>
                          </div>
                        </span>
                        {/* Asumiendo que este es el menú desplegable que quieres mostrar */}
                        {menuStates.dropdownTributarios && (
                          <ul
                            onTransitionEnd={handleTransitionEnd}
                            className={`absolute bottom-full left-0 py-3 sm:py-1 mr-20 -mb-32 w-48 menu-transitions ${
                              menuStates.dropdownTributarios
                                ? "shows"
                                : "closing"
                            }`}
                          >
                            <li>
                              <a
                                href="/page/profile/record"
                                className=" flex items-center p-2 bg-blue-900 text-white-fff  dark:text-white-fff group"
                              >
                                <FontAwesomeIcon
                                  icon={faPersonWalkingArrowRight}
                                  size="xl"
                                  className="ml-3  cursor-pointer "
                                />
                                {/* <button className="flex-1 ms-3 whitespace-nowrap " onClick={() => {
                              signOut();
                            }}>
                              Perfil
                            </button> */}
                                <div className="flex-1 ms-3 whitespace-nowrap">
                                  Perfil
                                </div>
                              </a>
                              {/* Agrega más opciones de menú aquí */}
                              <div
                                onClick={() => {
                                  setIsLoading(true);
                                  signOut();
                                }}
                                className=" flex items-center p-2 bg-blue-900 text-white-fff rounded-b-xl dark:text-white-fff group"
                              >
                                <svg
                                  className="flex-shrink-0 w-7 h-7 cursor-pointer text-white transition duration-75 dark:text-white "
                                  aria-hidden="true"
                                  xmlns="http://www.w3.org/2000/svg"
                                  fill="none"
                                  viewBox="0 0 18 16"
                                >
                                  <path
                                    stroke="currentColor"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M1 8h11m0 0L8 4m4 4-4 4m4-11h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"
                                  />
                                </svg>
                                <button className="flex-1 ms-3 whitespace-nowrap ">
                                  Cerrar sesión
                                </button>
                              </div>
                            </li>
                          </ul>
                        )}
                      </div>
                    )}
                  </>
                </div>
              </div>
              <div className="flex md:flex mr-8 sm:hidden ">
                {/* Contenido opcional (se alineará a la izquierda) */}
                <div className="flex-shrink-0 ml-auto">
                  {" "}
                  {/* Empuja el logo a la derecha */}
                  {townhall.logo && (
                    <Image
                      src={logoUrl}
                      className="object-contain rounded-full bg-white h-14 w-14 p-1"
                      width={60}
                      height={60}
                      alt="logo"
                    />
                  )}
                </div>
              </div>
            </div>

            <section className=" hidden sm:block md:block md:w-auto ">
              <ul className="ml-4 flex items-center space-x-4 ">
                <li>
                  <Link legacyBehavior href="/page/home/#inicio ">
                    <a
                      href="/page/home/#inicio"
                      // onClick={() => RouterContext('/Loader')}

                      className="text-white-fff p-0 border-b-2 border-transparent focus:border-b-4 focus:border-red-500 font-montserrat text-xs md:text-base "
                    >
                      INICIO
                    </a>
                  </Link>
                </li>
                <li>
                  <Link
                    legacyBehavior
                    href="/page/home/#publicaciones-oficiales"
                  >
                    <a
                      href="/page/home/#publicaciones-oficiales"
                      className="text-white-fff p-0 border-b-2 border-transparent focus:border-b-4 focus:border-red-500 font-montserrat text-xs md:text-base"
                    >
                      PUBLICACIONES OFICIALES
                    </a>
                  </Link>
                </li>
                <li>
                  <Link legacyBehavior href="/page/home/#instructivos">
                    <a
                      href="/page/home/#instructivos"
                      className="text-white-fff p-0 border-b-2 border-transparent focus:border-b-4 focus:border-red-500  font-montserrat text-xs md:text-base"
                    >
                      INSTRUCTIVOS
                    </a>
                  </Link>
                </li>
                {!session && (
                  <li className="flex-shrink-0 ml-4 sm:ml-0 relative z-10">
                    <div className="relative inline-flex">
                      <Login />
                    </div>
                  </li>
                )}
                {!session && (
                  <li>
                    <Register />
                  </li>
                )}
                {session && (
                  <li>
                    <div className="relative inline-flex">
                      <span
                        onClick={() => toggleMenuw("dropdownTributarios")}
                        className="text-white-fff p-0 border-b-2 border-transparent focus:border-b-4 focus:border-red-500 font-montserrat flex items-center cursor-pointer "
                      >
                        <FontAwesomeIcon
                          icon={faUser}
                          className="mr-2 text-xs md:text-base"
                        />
                        <div className="text-xs  md:text-base max-w-[140px] truncate ">
                          {session.user.fullname.toUpperCase()}
                        </div>
                        <svg
                          className="ml-3 w-4 h-4 cursor-pointer  rounded-full"
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 10 6"
                        >
                          <path
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="m1 1 4 4 4-4"
                          />
                        </svg>
                      </span>
                      {/* Asumiendo que este es el menú desplegable que quieres mostrar */}
                      {menuStates.dropdownTributarios && (
                        <ul
                          onTransitionEnd={handleTransitionEnd}
                          className={`absolute bottom-full left-0 py-3 sm:py-1 mr-20 -mb-32 w-48 menu-transitions ${
                            menuStates.dropdownTributarios ? "shows" : "closing"
                          }`}
                        >
                          <li>
                            <a
                              href="/page/profile/record"
                              className=" flex items-center p-2 bg-blue-900 text-white-fff  dark:text-white-fff group"
                            >
                              <FontAwesomeIcon
                                icon={faPersonWalkingArrowRight}
                                size="xl"
                                className="ml-3  cursor-pointer "
                              />
                              {/* <button className="flex-1 ms-3 whitespace-nowrap " onClick={() => {
                              signOut();
                            }}>
                              Perfil
                            </button> */}
                              <div className="flex-1 ms-3 whitespace-nowrap">
                                Perfil
                              </div>
                            </a>
                            {/* Agrega más opciones de menú aquí */}
                            <div
                              onClick={() => {
                                setIsLoading(true);
                                signOut();
                              }}
                              className=" flex items-center p-2 bg-blue-900 text-white-fff rounded-b-xl dark:text-white-fff group"
                            >
                              <svg
                                className="flex-shrink-0 w-7 h-7 cursor-pointer text-white transition duration-75 dark:text-white "
                                aria-hidden="true"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 18 16"
                              >
                                <path
                                  stroke="currentColor"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth="2"
                                  d="M1 8h11m0 0L8 4m4 4-4 4m4-11h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"
                                />
                              </svg>
                              <button className="flex-1 ms-3 whitespace-nowrap ">
                                Cerrar sesión
                              </button>
                            </div>
                          </li>
                        </ul>
                      )}
                    </div>
                  </li>
                )}
                <div className="flex-shrink-0  ">
                  {townhall.second_logo && (
                    <Image
                      src={secondLogoUrl}
                      className="object-contain rounded-full bg-white h-14 w-14 p-1"
                      width={60}
                      height={60}
                      alt="logo"
                    />
                  )}
                </div>
              </ul>
            </section>
          </div>
        </div>
      </nav>
    </>
  );
}
