"use client";

import FooterEn from "@/app/components/Footer/FooterEn";
import { faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
function Custom404() {
  return (
    <div className="flex items-center justify-center min-h-full bg-white mt-44">
      <div className="flex flex-col">
        <div className="flex flex-col items-center">
          <div className="text-red-700 font-bold text-9xl">
            <FontAwesomeIcon icon={faTriangleExclamation} />
          </div>

          <div className="text-black w-3/5 font-poppins text-base text-justify md:text-xl lg:text-2xl mt-16">
            Como persona natural no puede crear la Licencia de Actividades
            Económica, seleccione una{" "}
            <a href="/page/profile">
              <button className="text-blue-900">cuenta contribuyente </button>
            </a>{" "}
            o puede crear una{" "}
            <a href="/page/accountManagement/personalSignature">
              <button className="text-blue-900">firma personal</button>
            </a>{" "}
            o una{" "}
            <a href="/page/accountManagement/legalAccount">
              <button className="text-blue-900">cuenta juridica.</button>
            </a>
          </div>

          <a
            href="/page/home#inicio"
            className="flex items-center space-x-2 bg-blue-900 hover:bg-blue-900 text-gray-100 px-4 py-2 mt-6 rounded transition duration-150"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              ></path>
            </svg>
            <span>Inicio</span>
          </a>
        </div>
      </div>
      <FooterEn />
    </div>
  );
}

export default Custom404;
