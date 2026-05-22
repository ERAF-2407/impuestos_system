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

          <div className="text-black w-3/2 font-poppins text-base text-justify md:text-xl lg:text-2xl mt-16">
            No tiene esta opción disponible mientras no haya sido marcado como un <b>Agente de retención.</b>
          </div>
        </div>
      </div>
      <FooterEn />
    </div>
  );
}

export default Custom404;
