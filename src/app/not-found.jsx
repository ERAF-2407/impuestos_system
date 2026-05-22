"use client";
import Image from "next/image";

import FooterEn from "@/app/components/Footer/FooterEn";
function Custom404() {
  return (
    <div className="flex items-center justify-center min-h-full bg-white py-44">
      <div className="flex flex-col">
        <div className="flex flex-col items-center">
          <div className="text-blue-900 font-bold text-9xl">404</div>

          <div className="font-bold text-3xl xl:text-7xl lg:text-6xl md:text-5xl mt-10">
            Esta página no existe
          </div>

          <div className="text-gray-400 font-medium text-sm md:text-xl lg:text-2xl mt-8">
            No se pudo encontrar la página que estás buscando.
          </div>

          <a
            href="/page/home#inicio"
            className="flex items-center space-x-2 bg-blue-900 hover:bg-blue-900 text-gray-100 px-4 py-2 mt-6 rounded transition duration-150"
            title="Return Home"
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
