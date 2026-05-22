import { faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React from "react";

interface Props {
  data: {
    name: string;
    rif: string;
  };
}

export default function NameTaxpayer(props: Props) {
  return (
    <div className="transition-all duration-500 delay-200 text-blue-900 mt-12 ml-2 flex font-montserrat text-xs sm:text-base md:text-base ">
      <div className="flex mx-auto container">
        <p className="flex mr-1 ">
          <b>{props.data.rif} - </b>
        </p>
        <p className="flex mr-2">
          <b>{props.data.name} </b>
        </p>

        <FontAwesomeIcon
          icon={faEnvelope}
          className="text-blue-900 w-4 h-4 sm:w-5 sm:h-5 md:w-5 md:h-5 "
          size="2x"
        />
      </div>
    </div>
  );
}
