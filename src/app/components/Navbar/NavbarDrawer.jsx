"use client";
import { useSession, signOut } from "next-auth/react";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import "flowbite";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCar,
  faHome,
  faFileInvoiceDollar,
  faPaste,
  faPhone,
  faCheckToSlot,
  faPercent,
  faPersonChalkboard,
  faBusinessTime,
  faFolderMinus,
  faUsersGear,
  faBullhorn,
  faClipboardList,
  faHomeAlt,
  faHomeUser,
  faMoneyBillTransfer,
} from "@fortawesome/free-solid-svg-icons";
import Carga from "../Carga";

export default function NavbarDrawer() {
  const { data: session } = useSession();

  const [isLoading, setIsLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const [isMenuOpens, setIsMenuOpens] = useState(false);
  const [showText, setShowText] = useState(false);
  const [menuStates, setMenuStates] = useState({ dropdownCuentas: false });

  const v2 = session?.user?.params?.tax_customer_2;
  const tax_credit = session?.user?.params?.disable_tax_credit_menu;
  const retentions = session?.user?.params?.retentions;

  const toggleMenus = () => {
    if (isMenuOpen) {
      setIsTransitioning(true); // Inicia la transición de cierre
    } else {
      setIsMenuOpen(true); // Abre el menú inmediatamente
    }
  };

  const handleTransitionEnd = () => {
    if (isTransitioning) {
      setIsMenuOpen(false); // Oculta el menú al finalizar la transición
      setIsTransitioning(false); // Restablece la transición
    }
  };

  // const toggleMenus = () => {
  //   setIsMenuOpens(!isMenuOpens);
  // };

  const handleMouseOver = () => {
    setShowText(true);
  };
  const handleMouseOut = () => {
    setShowText(false);
  };

  // Estado para cada menú desplegable

  // Función para abrir/cerrar un menú desplegable.
  const toggleMenu = (id) => {
    // Verifica si algún otro menú está abierto
    if (Object.values(menuStates).some((state) => state)) {
      // Si hay algún menú abierto, ciérralo
      Object.keys(menuStates).forEach((key) => {
        if (key !== id) {
          setMenuStates((prevState) => ({ ...prevState, [key]: false }));
        }
      });
    }
    // Abre el menú seleccionado
    setMenuStates((prevState) => ({ ...prevState, [id]: !prevState[id] }));
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      // Verifica si el clic fue fuera del botón del menú y del menú mismo
      const menuButton = document.getElementById("navbar-hamburger");
      const menu = document.querySelector("#navbar-hamburger + section"); // Asegúrate de seleccionar el menú correctamente

      if (
        menuButton &&
        menu &&
        !menuButton.contains(event.target) &&
        !menu.contains(event.target) &&
        isMenuOpen
      ) {
        setIsTransitioning(true); // Inicia la transición de cierre
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  // useEffect(() => {
  //   const handleClickOutside = (event) => {
  //     // Verifica si el clic fue fuera del menú y si está abierto
  //     if (!event.target.closest("#navbar-hamburger") && isMenuOpen) {
  //       setIsTransitioning(true); // Inicia la transición de cierre
  //     }
  //   };

  //   document.addEventListener("mousedown", handleClickOutside);

  //   return () => {
  //     document.removeEventListener("mousedown", handleClickOutside);
  //   };
  // }, [isMenuOpen]);

  return (
    <>
      <style jsx global>{`
        @keyframes slideDown {
          0% {
            max-height: 0;
            opacity: 0;
          }
          100% {
            max-height: 1000px;
            opacity: 1;
          }
        }

        @keyframes slideUp {
          0% {
            max-height: 1000px;
            opacity: 1;
          }
          100% {
            max-height: 0;
            opacity: 0;
          }
        }

        .slide-down {
          animation: slideDown 3s ease forwards;
        }

        .slide-up {
          animation: slideUp 3s ease forwards;
        }

        .hidden-menu {
          display: none;
        }
      `}</style>

      {isLoading && <Carga />}

      <div className="text-center">
        {session && (
          <button
            onClick={toggleMenus}
            aria-expanded={isMenuOpens}
            data-collapse-toggle="drawer-navigation"
            type="button"
            className="inline-flex items-center justify-end -ml-3 md:-ml-5 sm:-ml-4 mr-2 p-0 w-10 h-10 text-sm text-white-fff rounded-lg focus:outline-none dark:text-white-fff dark:focus:ring-white-fff md:block"
            data-drawer-target="drawer-navigation"
            data-drawer-show="drawer-navigation"
            aria-controls="drawer-navigation"
          >
            <svg
              className="w-8 h-8"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 17 14"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M1 1h15M1 7h15M1 13h15"
              />
            </svg>
          </button>
        )}
      </div>
      {session && (
        <div
          className={`container menu-transition ${
            isMenuOpen ? "show" : "closing"
          } ${isTransitioning ? "closing" : "show"}`}
          onTransitionEnd={handleTransitionEnd}
        >
          <div
            onMouseEnter={handleMouseOver}
            onMouseLeave={handleMouseOut}
            id="drawer-navigation"
            className=" fixed top-8  -ml-20 h-screen py-3 pl-6 pr-3 overflow-y-auto transition-transform translate-x-0 bg-white  border-r border-zinc-300 dark:border-zinc-200 "
            aria-labelledby="drawer-navigation-label"
            tabIndex={-1}
          >
            <div className="py-0 overflow-y-auto   ">
              <ul className="space-y-1 font-medium">
                {session && session.user.taxpayer_id !== "false" && (
                  <div>
                    {/* <li>
                      <a
                        href="/page/cartcopy"
                        className=" icon-link flex items-center p-2 text-black rounded-lg dark:text-black hover:bg-gray-100 group"
                      >
                        <svg
                          className="w-7 h-7 text-gray-500 transition duration-75 dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 22 21"
                        >
                          <FontAwesomeIcon icon={faClipboardList} />
                        </svg>
                        {showText && <span className="ms-3">Tablero</span>}
                      </a>
                    </li> */}

                    <li className="md:hidden sm:hidden lg:hidden block">
                      <a
                        href="/page/home#inicio"
                        className=" icon-link flex items-center p-2 text-black rounded-lg dark:text-black hover:bg-gray-100 group"
                      >
                        <svg
                          className="w-7 h-7 text-blue-900 transition duration-75 dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 22 21"
                        >
                          <FontAwesomeIcon icon={faHomeUser} />
                        </svg>
                        {showText && <span className="ms-3">Inicio</span>}
                      </a>
                    </li>

                    <li>
                      <button
                        type="button"
                        onClick={() => toggleMenu("dropdownExamples")}
                        className="icon-link flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-examples"
                        data-collapse-toggle="dropdown-examples"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          <FontAwesomeIcon icon={faUsersGear} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Gestión de Cuentas
                          </span>
                        )}
                        {showText && (
                          <svg
                            className="w-3 h-3"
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
                        )}
                      </button>
                      {menuStates.dropdownExamples && (
                        <ul
                          id="dropdown-examples"
                          className={`py-0 space-y-0 transition-all duration-1000 ${
                            menuStates.dropdownExamples
                              ? "slide-down"
                              : "slide-up hidden-menu"
                          }`}
                        >
                          {showText && (
                            <li>
                              <a
                                href="/page/profile"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Cuentas
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="/page/accountManagement/legalAccount/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Cuenta Jurídica
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="/page/accountManagement/personalSignature/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Firma Personal
                              </a>
                            </li>
                          )}
                        </ul>
                      )}
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => toggleMenu("dropdownCuentas")}
                        className=" icon-link flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-cuentas"
                        data-collapse-toggle="dropdown-cuentas"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          <FontAwesomeIcon icon={faFileInvoiceDollar} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Gestión de Pagos
                          </span>
                        )}
                        {showText && (
                          <svg
                            className="w-3 h-3"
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
                        )}
                      </button>
                      {menuStates.dropdownCuentas && (
                        <ul
                          id="dropdown-cuentas"
                          className={`py-0 space-y-0 transition-all duration-1000 ${
                            menuStates.dropdownCuentas
                              ? "slide-down"
                              : "slide-up hidden-menu"
                          }`}
                        >
                          {showText && (
                            <li>
                              <a
                                href="/page/payment/pendingPayment/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                              >
                                Compromisos de Pagos Pendiente/ En revisión
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="/page/payment/paymentReceipts/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Recibos de Pago
                              </a>
                            </li>
                          )}
                          {tax_credit && showText && (
                            <li>
                              <a
                                href="/page/payment/taxCredit/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Crédito Fiscal del Contribuyente
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="/page/payment/paymentHistory/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Histórico de pago del contribuyente
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="/page/payment/taxpayerPayments/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Pagos contribuyente
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="/page/payment/paymentData/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Datos para pagos
                              </a>
                            </li>
                          )}
                        </ul>
                      )}
                    </li>

                    <li>
                      <button
                        type="button"
                        onClick={() => toggleMenu("dropdownDeclarations")}
                        className=" icon-link flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-cuentas"
                        data-collapse-toggle="dropdown-cuentas"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          {/* <FontAwesomeIcon icon={faMoneyCheckDollar} /> */}
                          <FontAwesomeIcon icon={faFolderMinus} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Declaraciones
                          </span>
                        )}
                        {showText && (
                          <svg
                            className="w-3 h-3"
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
                        )}
                      </button>
                      {menuStates.dropdownDeclarations && (
                        <ul
                          id="dropdown-declarations"
                          className={`py-0 space-y-0 transition-all duration-1000 ${
                            menuStates.dropdownDeclarations
                              ? "slide-down"
                              : "slide-up hidden-menu"
                          }`}
                        >
                          {showText && (
                            <li>
                              <a
                                href="/page/declarations/notDeclarations/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                              >
                                Sin Declarar
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="/page/declarations/declared/"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Declaradas
                              </a>
                            </li>
                          )}
                        </ul>
                      )}
                    </li>

                    {retentions && (
                      <li>
                        <button
                          type="button"
                          onClick={() => toggleMenu("dropdownRetenciones")}
                          className="flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                          aria-controls="dropdown-retenciones"
                          data-collapse-toggle="dropdown-retenciones"
                        >
                          <svg
                            className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                            aria-hidden="true"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="currentColor"
                            viewBox="0 0 18 21"
                          >
                            <FontAwesomeIcon icon={faMoneyBillTransfer} />
                          </svg>
                          {showText && (
                            <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                              Retenciones
                            </span>
                          )}
                          {showText && (
                            <svg
                              className="w-3 h-3"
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
                          )}
                        </button>
                        {menuStates.dropdownRetenciones && (
                          <ul
                            id="dropdown-retenciones"
                            className="py-0 space-y-0"
                          >
                            {showText && (
                              <li>
                                <a
                                  href="/page/retentions"
                                  className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                                >
                                  Retenciones
                                </a>
                              </li>
                            )}
                            {showText && (
                              <li>
                                <a
                                  href="/page/retentions/paymentRetention"
                                  className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                                >
                                  Pagos de retención
                                </a>
                              </li>
                            )}
                          </ul>
                        )}
                      </li>
                    )}
                    {/* <li>
                      <button
                        type="button"
                        onClick={() => toggleMenu("dropdownCatastro")}
                        className="flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-catastro"
                        data-collapse-toggle="dropdown-catastro"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          <FontAwesomeIcon icon={faLandmark} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Gestión de Catastro
                          </span>
                        )}
                        {showText && (
                          <svg
                            className="w-3 h-3"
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
                        )}
                      </button>
                      {menuStates.dropdownCatastro && (
                        <ul id="dropdown-catastro" className="py-0 space-y-0">
                          {showText && (
                            <li>
                              <a
                                href="#"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                              >
                                Products
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="#"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Billing
                              </a>
                            </li>
                          )}
                          {showText && (
                            <li>
                              <a
                                href="#"
                                className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                              >
                                Invoice
                              </a>
                            </li>
                          )}
                        </ul>
                      )}
                    </li> */}
                    <li>
                      <button
                        type="button"
                        onClick={() => toggleMenu("dropdownTributarios")}
                        className="flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-tributarios"
                        data-collapse-toggle="dropdown-tributarios"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75 dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          <FontAwesomeIcon icon={faPaste} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Licencias de Actividad Económica
                          </span>
                        )}
                        {showText && (
                          <svg
                            className="w-3 h-3"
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
                        )}
                      </button>
                      <ul
                        id="dropdown-tributarios"
                        className={`py-0 space-y-0 transition-all duration-200 ${
                          menuStates.dropdownTributarios
                            ? "slide-down"
                            : "slide-up hidden-menu"
                        }`}
                      >
                        {showText && (
                          <li>
                            <a
                              href="/page/patent/registerEconomicActivityLicense"
                              className="flex items-center w-full p-2 text-black transition duration-500 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                            >
                              Registro de Licencias de Actividad Económica
                            </a>
                          </li>
                        )}
                        {v2 && showText && (
                          <li>
                            <a
                              href="/page/patent/requestEconomicActivityLicense"
                              className="flex items-center w-full p-2 text-black transition duration-500 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                            >
                              Solicitud de Licencias de Actividad Económica
                            </a>
                          </li>
                        )}
                        {showText && (
                          <li>
                            <a
                              href="/page/patent/registerForeignLicense"
                              className="flex items-center w-full p-2 text-black transition duration-500 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                            >
                              Registro de Licencia Foránea
                            </a>
                          </li>
                        )}
                        {v2 && showText && (
                          <li>
                            <a
                              href="/page/patent/requestForeignLicense"
                              className="flex items-center w-full p-2 text-black transition duration-500 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                            >
                              Solicitud de Licencia Foránea
                            </a>
                          </li>
                        )}
                      </ul>
                    </li>

                    <li>
                      <button
                        type="button"
                        onClick={() => toggleMenu("dropdownVehicle")}
                        className="flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-vehicle"
                        data-collapse-toggle="dropdown-vehicle"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75 dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          <FontAwesomeIcon icon={faCar} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Gestión de Vehículos
                          </span>
                        )}
                        {showText && (
                          <svg
                            className="w-3 h-3"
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
                        )}
                      </button>
                      <ul
                        id="dropdown-vehicle"
                        className={`py-0 space-y-0 transition-all duration-200 ${
                          menuStates.dropdownVehicle
                            ? "slide-down"
                            : "slide-up hidden-menu"
                        }`}
                      >
                        {showText && (
                          <li>
                            <a
                              href="/page/patent/patentVehicle"
                              className="flex items-center w-full p-2 text-black transition duration-500 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                            >
                              Vehículos
                            </a>
                          </li>
                        )}
                      </ul>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => toggleMenu("dropdownProperty")}
                        className="flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-vehicle"
                        data-collapse-toggle="dropdown-vehicle"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75 dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          <FontAwesomeIcon icon={faHome} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Gestión de Catastro
                          </span>
                        )}
                        {showText && (
                          <svg
                            className="w-3 h-3"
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
                        )}
                      </button>
                      <ul
                        id="dropdown-property"
                        className={`py-0 space-y-0 transition-all duration-200 ${
                          menuStates.dropdownProperty
                            ? "slide-down"
                            : "slide-up hidden-menu"
                        }`}
                      >
                        {showText && (
                          <li>
                            <a
                              href="/page/patent/patentProperty"
                              className="flex items-center w-full p-2 text-black transition duration-500 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black"
                            >
                              Inmuebles Urbanos y Peri Urbanos
                            </a>
                          </li>
                        )}
                      </ul>
                    </li>

                    <button
                      type="button"
                      onClick={() => toggleMenu("dropdownTasas")}
                      className="flex items-center w-full p-2 text-base text-black transition duration-500 rounded-lg group hover:bg-gray-100 dark:text-black "
                      aria-controls="dropdown-tasa"
                      data-collapse-toggle="dropdown-tasa"
                    >
                      <svg
                        className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="currentColor"
                        viewBox="0 0 18 21"
                      >
                        <FontAwesomeIcon icon={faPercent} />
                      </svg>
                      {showText && (
                        <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                          Tasas
                        </span>
                      )}
                      {showText && (
                        <svg
                          className="w-3 h-3"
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
                      )}
                    </button>
                    {menuStates.dropdownTasas && (
                      <ul
                        id="dropdown-tasa"
                        className={`py-0 space-y-0 transition-all duration-200 ${
                          menuStates.dropdownTasas
                            ? "slide-down"
                            : "slide-up hidden-menu"
                        }`}
                      >
                        {showText && (
                          <li>
                            <a
                              href="/page/rates/publishedRates"
                              className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                            >
                              Tasas Publicadas
                            </a>
                          </li>
                        )}

                        {showText && (
                          <li>
                            <a
                              href="/page/rates/requestRate"
                              className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                            >
                              Solicitud de tasa
                            </a>
                          </li>
                        )}
                      </ul>
                    )}
                    {v2 && (
                      <button
                        type="button"
                        onClick={() => toggleMenu("dropdownSolvencia")}
                        className="flex items-center w-full p-2 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-solvencia"
                        data-collapse-toggle="dropdown-solvencia"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          <FontAwesomeIcon icon={faPersonChalkboard} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Solvencia
                          </span>
                        )}
                        {showText && (
                          <svg
                            className="w-3 h-3"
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
                        )}
                      </button>
                    )}
                    {menuStates.dropdownSolvencia && (
                      <ul
                        id="dropdown-solvencia"
                        className={`py-0 space-y-0 transition-all duration-200 ${
                          menuStates.dropdownSolvencia
                            ? "slide-down"
                            : "slide-up hidden-menu"
                        }`}
                      >
                        {showText && (
                          <li>
                            <a
                              href="/page/solvency"
                              className="flex items-center w-full p-2 text-black transition duration-75 rounded-lg pl-11 group hover:bg-gray-100 dark:text-black "
                            >
                              Solicitud de Solvencia
                            </a>
                          </li>
                        )}
                      </ul>
                    )}
                    {v2 && (
                      <li>
                        <a href="/page/temporaryPermits">
                          <button
                            type="button"
                            className="flex items-center w-full p-2 pb-4 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                            aria-controls="dropdown-catastro"
                            data-collapse-toggle="dropdown-catastro"
                          >
                            <svg
                              className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                              aria-hidden="true"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="currentColor"
                              viewBox="0 0 18 21"
                            >
                              <FontAwesomeIcon icon={faBusinessTime} />
                            </svg>
                            {showText && (
                              <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                                Solicitudes de trámites y permisos
                              </span>
                            )}
                          </button>
                        </a>
                      </li>
                    )}
                    {v2 && (
                      <li>
                        <a href="/page/publicityBlurb">
                          <button
                            type="button"
                            className="flex items-center w-full p-2 pb-4 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                            aria-controls="dropdown-catastro"
                            data-collapse-toggle="dropdown-catastro"
                          >
                            <svg
                              className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                              aria-hidden="true"
                              xmlns="http://www.w3.org/2000/svg"
                              fill="currentColor"
                              viewBox="0 0 18 21"
                            >
                              <FontAwesomeIcon icon={faBullhorn} />
                            </svg>
                            {showText && (
                              <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                                Solicitud de publicidad y propaganda
                              </span>
                            )}
                          </button>
                        </a>
                      </li>
                    )}
                    {/* <li>
                      <button
                        type="button"
                        className="flex items-center w-full p-2 pb-4 text-base text-black transition duration-75 rounded-lg group hover:bg-gray-100 dark:text-black "
                        aria-controls="dropdown-catastro"
                        data-collapse-toggle="dropdown-catastro"
                      >
                        <svg
                          className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                          aria-hidden="true"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="currentColor"
                          viewBox="0 0 18 21"
                        >
                          <FontAwesomeIcon icon={faEnvelope} />
                        </svg>
                        {showText && (
                          <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap">
                            Notificaciones
                          </span>
                        )}
                      </button>
                    </li> */}
                  </div>
                )}

                <li>
                  <a href="/page/home/#contactanos">
                    <div className="flex items-center p-2 text-black rounded-lg dark:text-blalck hover:bg-gray-100  group">
                      <svg
                        className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="currentColor"
                        viewBox="0 0 18 21"
                      >
                        <FontAwesomeIcon icon={faPhone} />
                      </svg>
                      {showText && (
                        <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap text-black ">
                          Contáctenos
                        </span>
                      )}
                    </div>
                  </a>
                </li>
                <li>
                  <a
                    href="/page/privacyPolicies"
                    className="flex items-center p-2 pb-4 text-black rounded-lg dark:text-black hover:bg-gray-100 group"
                  >
                    <svg
                      className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75  dark:text-blue-900 "
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="currentColor"
                      viewBox="0 0 18 21"
                    >
                      <FontAwesomeIcon icon={faCheckToSlot} />
                    </svg>
                    {showText && (
                      <span className="flex-1 ms-3 text-left rtl:text-right whitespace-nowrap text-black">
                        Políticas de Privacidad
                      </span>
                    )}
                  </a>
                </li>

                <div className="flex-auto relative">
                  <li id="footer_ins" className="absolute bottom-0 w-full">
                    <div className="flex items-center p-2 text-black rounded-lg dark:text-black group">
                      <svg
                        className="flex-shrink-0 w-7 h-7 text-blue-900 transition duration-75 dark:text-blue-900"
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
                      {showText && (
                        <button
                          className="flex-1 ms-3 mr-48 whitespace-nowrap"
                          onClick={() => {
                            signOut();
                          }}
                        >
                          Cerrar sesión
                        </button>
                      )}
                    </div>
                  </li>
                </div>
              </ul>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
