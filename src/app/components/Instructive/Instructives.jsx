"use client";
import {
  faBuildingCircleCheck,
  faBusinessTime,
  faCarRear,
  faFileLines,
  faMoneyBillTransfer,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

const Instructives = () => {
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  return (
    <>
      <section
        className="isolate bg-white px-30 pt-12 lg:px-8 flex flex-col  items-center overflow-x-hidden"
        id="instructivos"
      >
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-bold  text-blue-900  -mx-96 sm:text-4xl mb-10">
            <b>Instructivos</b>
          </h1>
        </div>

        <div className="w-full cards-container flex justify-center gap-8 mb-20">
          <a target="_blank" href="/docs/REGISTRO DE LICENCIA.pdf">
            <div className="max-w-sm border-4 rounded-3xl dark:bg-stone-320 bg-stone-320 dark:border-stone-200 shadow-lg hover:shadow-slate-500 border-stone-200 transition-all duration-300 hover:scale-125  ">
              <div className="pb-5 ">
                <div className="w-28 text-blue-900 h-10 p-16 mx-8 mt-7 bg-white-fff  bg-opacity-50 rounded-3xl  dark:slate-300 dark:slate-300 ">
                  <FontAwesomeIcon
                    // iszoomed
                    icon={faFileLines}
                    className=" -mx-10 -mt-10  size-20"
                    size="4x"
                    // style={{ color: "#2b4b7b" }}
                  />
                </div>
                <h5 className="text-center w-42 mt-2 font-semibold  text-slate-500 ">
                  Licencia de <br /> Actividades <br /> Económicas
                </h5>
              </div>
            </div>
          </a>
          <a target="_blank" href="/docs/INMUEBLES.pdf">
            <div className="max-w-sm border-4 rounded-3xl dark:bg-stone-320 bg-stone-320 dark:border-stone-200  border-stone-200 transition-all duration-300 hover:scale-125  shadow-lg hover:shadow-slate-500">
              <div className="pb-5">
                <div className="w-28 text-blue-900 h-10 p-16 mx-8 mt-7 bg-white-fff bg-opacity-50  rounded-3xl shadow dark:slate-300 dark:slate-300 ">
                  <FontAwesomeIcon
                    icon={faBuildingCircleCheck}
                    className="-mx-10 -mt-10  size-20"
                    size="4x"
                    // style={{ color: "#2b4b7b" }}
                  />
                </div>
                <h5 className="text-center w-42 mt-2 font-semibold  text-slate-500 ">
                  <br />
                  Inmuebles
                  <br />
                  Urbanos
                </h5>
              </div>
            </div>
          </a>
          <a target="_blank" href="/docs/TRÁMITES Y PERMISOS.pdf">
            <div className="max-w-sm border-4 rounded-3xl dark:bg-stone-320 bg-stone-320 dark:border-stone-200  border-stone-200 transition-all duration-300 hover:scale-125 shadow-lg hover:shadow-slate-500 ">
              <div className="pb-5">
                <div className="w-28 text-blue-900 h-10 p-16 mx-8 mt-7  bg-white-fff bg-opacity-50  rounded-3xl shadow dark:slate-300 dark:slate-300">
                  <FontAwesomeIcon
                    icon={faBusinessTime}
                    className="-mx-10 -mt-10  size-20"
                    size="4x"
                    // style={{ color: "#2b4b7b" }}
                  />
                </div>
                <h5 className="text-center w-42 mt-2 font-semibold  text-slate-500 ">
                  <br />
                  Trámites y<br /> Permisos
                </h5>
              </div>
            </div>
          </a>
          <a target="_blank" href="/docs/VEHÍCULOS.pdf">
            <div className="max-w-sm border-4 rounded-3xl dark:bg-stone-320 bg-stone-320 dark:border-stone-200  border-stone-200 transition-all duration-300 hover:scale-125 shadow-lg hover:shadow-slate-500 ">
              <div className="pb-5">
                <div className="w-28 text-blue-900 h-10 p-16 mx-8 mt-7 bg-white-fff bg-opacity-50  rounded-3xl shadow dark:slate-300 dark:slate-300 ">
                  <FontAwesomeIcon
                    icon={faCarRear}
                    className="-mx-10 -mt-10  size-20"
                    size="4x"
                    // style={{ color: "#2b4b7b" }}
                  />
                </div>
                <h5 className="text-center w-42 mt-2 font-semibold  text-slate-500 ">
                  <br />
                  <br />
                  Vehículos
                </h5>
              </div>
            </div>
          </a>
          <a target="_blank" href="/docs/SOLVENCIAS.pdf">
            <div className="max-w-sm border-4 rounded-3xl dark:bg-stone-320 bg-stone-320 dark:border-stone-200  border-stone-200 transition-all duration-300 hover:scale-125 shadow-lg hover:shadow-slate-500 ">
              <div className="pb-5">
                <div className="w-28 text-blue-900 h-10 p-16 mx-8 mt-7 bg-white-fff bg-opacity-50  rounded-3xl shadow dark:slate-300 dark:slate-300 ">
                  <FontAwesomeIcon
                    icon={faMoneyBillTransfer}
                    className="-mx-10 -mt-10  size-20"
                    size="4x"
                    // style={{ color: "#2b4b7b" }}
                  />
                </div>
                <h5 className="text-center w-42 mt-2 font-semibold  text-slate-500 ">
                  <br />
                  Solicitud de
                  <br /> Solvencias
                </h5>
              </div>
            </div>
          </a>
        </div>
      </section>
    </>
  );
};

export default Instructives;
