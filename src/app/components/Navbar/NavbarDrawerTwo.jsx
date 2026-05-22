"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function NavbarDrawer() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const toggleMenu = () => {
    if (isTransitioning) {
      return; // No hacer nada si está en transición
    }
    if (isMenuOpen) {
      setIsTransitioning(true); // Inicia la transición de cierre
    } else {
      setIsMenuOpen(true); // Abre el menú
    }
  };

  const handleTransitionEnd = () => {
    if (isTransitioning) {
      setIsMenuOpen(false); // Oculta el menú al finalizar la transición
      setIsTransitioning(false); // Restablece la transición
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest("#navbar-hamburger") && isMenuOpen) {
        setIsTransitioning(true); // Inicia la transición de cierre
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);
  return (
    <>
      <button
        onClick={toggleMenu}
        data-collapse-toggle="navbar-hamburger"
        type="button"
        className="inline-flex items-center justify-center   -mr-4 p-0 w-10 h-10 text-sm text-white-fff rounded-lg focus:outline-none dark:text-white-fff dark:focus:ring-white-fff md:block"
        aria-controls="navbar-hamburger"
        aria-expanded={isMenuOpen}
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
      <div
        className={`w-full menu-transitionns ${
          isMenuOpen ? "showns" : "closingns" // Solo aplica "showns" si está abierto
        } ${isTransitioning ? "closingns" : "showns"}`}
        onTransitionEnd={handleTransitionEnd}
      >
        <section
          className="absolute -left-20 ml-8  top-8 w-48 origin-top-right rounded-b bg-blue-900 py-1 shadow-lg ring-1  ring-white-fff ring-opacity-5 focus:outline-none"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="user-menu-button"
          tabIndex={-1}
        >
          <div className=" block sm:hidden md:hidden lg:hidden xl:hidden ">
            <div>
              <Link legacyBehavior href="/page/home/#inicio ">
                <a
                  href="/page/home/#inicio"
                  className="block px-2 py-2 ml-3  text-sm text-white-fff font-montserrat"
                >
                  INICIO
                </a>
              </Link>
            </div>
            <div>
              <Link legacyBehavior href="/page/home/#publicaciones-oficiales">
                <a
                  href="/page/home/#publicaciones-oficiales"
                  className="block px-2 py-2 ml-3 text-sm text-white-fff font-montserrat"
                >
                  PUBLICACIONES OFICIALES
                </a>
              </Link>
            </div>
            <div>
              <Link legacyBehavior href="/page/home/#instructivos">
                <a
                  href="/page/home/#instructivos"
                  className="block px-2 py-2  ml-3 text-sm text-white-fff font-montserrat "
                >
                  INSTRUCTIVOS
                </a>
              </Link>
            </div>
          </div>
          <div>
            <a
              href="/page/rates/publishedRates"
              className="block px-2 py-2 ml-3 md:ml-0 text-sm text-white-fff font-montserrat"
            >
              TASAS
            </a>
          </div>

          <div>
            <a
              href="/page/home/#contactanos"
              className="block px-2 py-2 ml-3 md:ml-0 text-sm text-white-fff font-montserrat"
            >
              CONTÁCTANOS
            </a>
          </div>
          <div>
            <a
              href="/page/privacyPolicies"
              className="block px-2 py-2 ml-3 md:ml-0 text-sm text-white-fff"
            >
              POLÍTICAS DE PRIVACIDAD
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
