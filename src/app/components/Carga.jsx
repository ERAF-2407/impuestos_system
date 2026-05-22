import React from "react";
import { useLoading } from "../context/LoadingContext";

function Carga() {
  return (
    <div>
      {/* <div
      className="error-bar"
     
    >
      ¡Error!
    </div> */}
      <div
        className="carga"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 9999,
          backgroundColor: "rgba(255, 255, 255, 0.8)",
        }}
      >
        <div id="page">
          <div id="container">
            <div id="ring"></div>
            <div id="ring"></div>
            <div id="ring"></div>
            <div id="ring"></div>
            <div id="wifi-loader">
              <div
                id="imgs"
                className="flex items-center justify-center h-screen"
              ></div>
              <div className="text" data-text="CARGANDO"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Carga;
