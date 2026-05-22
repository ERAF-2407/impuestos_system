"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import LoadingOverlay from "@/app/components/Loader";
import Link from "next/link";
import { renderInput } from "@/app/components/RenderField";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Modal from "@/app/components/Modal/Modal";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";
import FooterEn from "@/app/components/Footer/FooterEn";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { error } from "console";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
// type Townhall = {
//   name: string;
// };

type Data = {
  code: string;
  id: number;
};

interface Rate {
  id: string | number;
  name: string;
  type: string;
  date: string;
}
interface UserSession {
  user: {
    email?: string;
    fullname?: string;
    user_id?: number;
    taxpayer_id?: string;
    session_id?: string;
    csrf_token?: string;
    check?: string;
    taxpayer_session?: string;
  };
}
interface ITaxpayer {
  name: string;
  taxpayer_id: string;
  user_id: number;
  rif: string;
  state: string;
  municipality: string;
  parish: string;
  sector: string;
  local_phone: string;
  cellphone: string;
  profile: boolean;
}

type Product = {
  id: number;
  name: string;
  check: boolean;
};

export default function CreateRates() {
  useDocumentTitle("Crear Solicitud de Tasa");

  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  const [showModal, setShowModal] = useState(false);
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const [rif, setRif] = useState("");
  const [name, setName] = useState("");
  const [licencia, setLicencia] = useState("");
  const [servicio, setServicio] = useState("");
  const [servicioError, setServicioError] = useState("");
  const [licenciaError, setLicenciaError] = useState("");
  const [producto, setProducto] = useState("");

  const [productoError, setProductoError] = useState("");

  const [mostrarInput, setMostrarInput] = useState(false);
  const [mostrarSelect, setMostrarSelect] = useState(false);
  const [textoLabel, setTextoLabel] = useState("Tipo de Tasa");

  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [byProperty, setByProperty] = useState<Data[]>([]);
  const [byLae, setByLae] = useState<Data[]>([]);
  const [byVehicle, setByVehivle] = useState<Data[]>([]);
  const [records, setRecords] = useState<Data[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        const fetchTaxpayer = async () => {
          const data = {
            taxpayer_id: session.user.taxpayer_id,
            taxpayer_session: session.user.taxpayer_session,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/profile`, { token });
          if (result) {
            setTaxpayerSession(result.taxpayer_session);
            setTaxpayer(result.taxpayer);
            setName(result.taxpayer_session.name);
            setRif(result.taxpayer_session.rif);
            const result_data = await fetchData(`${url}/website/rate/request`, {
              token,
            });
            if (result_data) {
              console.log(result_data.data);

              setByProperty(result_data.data.patents_pp);
              setByLae(result_data.data.patents_pic);
              setByVehivle(result_data.data.patents_veh);
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [secretKey, url, session, router]);

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  const handleRifChange = (event: ChangeEvent<HTMLInputElement>) => {
    setRif(event.target.value.toUpperCase());
  };
  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
  };

  const handleProduct = (id: number) => {
    // Encuentra el índice del producto en el array
    const productIndex = products.findIndex((p) => p.id === id);

    if (productIndex !== -1) {
      // Crea una copia superficial del array de productos
      const updatedProducts = [...products];

      // Invierte el valor 'check' del producto encontrado
      updatedProducts[productIndex] = {
        ...updatedProducts[productIndex], // Propaga las propiedades existentes
        check: !updatedProducts[productIndex].check, // Invierte el valor de 'check'
      };

      // Actualiza el estado con el nuevo array modificado
      setProducts(updatedProducts);

      console.log(updatedProducts);
    }
  };

  const handleLicenciaChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const valor = event.target.value;
    console.log(valor);

    setLicencia(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setLicenciaError("");
    }
  };

  const handleProductoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    setProducto(valor);

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setProductoError("");
    }
  };
  const handleServicioChange = async (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const valor = event.target.value;
    setServicio(valor);
    setLicencia("");

    // Si el usuario comienza a escribir, se limpia el mensaje de error
    if (valor.trim()) {
      setServicioError("");
    }
    setIsLoading(true); // Establecer isLoading en true antes de comenzar la carga de datos

    const data = {
      type_rate: valor,
    };
    const token = jwt.sign(data, `${secretKey}`);
    try {
      const result = await fetchData(`${url}/website/get/product/rate`, {
        token,
      });

      if (!result || !result.data) {
        throw new Error("No se pudieron cargar los datos");
      }

      setProducts(result.data); // Actualizar el estado con los datos cargados
    } catch (error) {
      console.error(error);
      // Manejar errores aquí, por ejemplo, mostrando un mensaje de error al usuario
    } finally {
      setIsLoading(false); // Establecer isLoading en false una vez que la carga de datos ha terminado, ya sea con éxito o con error
    }

    switch (event.target.value) {
      case "by_taxpayer":
        setTextoLabel("Contribuyente");
        setRecords([]);
        break;
      case "by_lae":
        setTextoLabel(" Licencia de Actividades Económicas");
        setRecords(byLae);
        break;
      case "by_property":
        setTextoLabel(" Inmuebles Urbanos y Periurbanos");
        setRecords(byProperty);
        break;
      case "by_vehicle":
        setTextoLabel(" Vehículos");
        setRecords(byVehicle);

        break;
      default:
        setTextoLabel("Tipo de Tasa");
    }
  };

  const createSubmit = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    let lae = "";
    let pp = "";
    let pv = "";

    if (servicio == "by_lae") {
      lae = licencia;
    }
    if (servicio == "by_property") {
      pp = licencia;
    }
    if (servicio == "by_vehicle") {
      pv = licencia;
    }

    const data = {
      taxpayer_id: session.user.taxpayer_session,
      rates_config: products,
      type_rate: servicio,
      p_industry_commerce_id: lae,
      p_property_id: pp,
      p_vehicle_id: pv,
    };
    const token = jwt.sign(data, `${secretKey}`);

    try {
      const response = await fetchData(`${url}/website/rate/request/create`, {
        token,
      });

      if (response.status) {
        router.push("/page/rates/requestRate");
        setIsLoading(false);
      } else {
        console.log(response.error);
        setIsLoading(false);
      }
    } catch (error) {
      console.error(error);
      setIsLoading(false);
    }
  };

  return (
    <>
      <form onSubmit={createSubmit}>
        {isLoading && <Carga />}

        <div className=" flex flex-col   items-center justify-center">
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20 ">
                <NameTaxpayer data={taxpayerSession} />

                <div className="bg-gray-100 container shadow-lg rounded-lg p-2 m-2 w-[21rem] sm:w-[80rem] md:w-[80rem]">
                  <div className="  flex  border-b-2 mt-2 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-20 md:mx-20">
                    <a href="/page/rates/requestRate">
                      <div className="  icono-grande">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer"
                        />
                      </div>
                    </a>
                    <div className="mx-2 flex justify-center  text-sm sm:text-2xl md:text-2xl text-slate-500 font-montserrat">
                      <b>Solicitud de Tasa</b>
                    </div>
                  </div>

                  <div className="py-1 ">
                    <div className="items-start  border-b-2 mx-2 sm:mx-20 md:mx-20 justify-center mt-0 sm:mt-4 md:mt-4 mb-10 my-1 pt-2 text-xs sm:text-2xl md:text-2xl flex text-slate-600 font-montserrat ">
                      Datos Generales
                    </div>
                  </div>

                  <div className="mx-2 sm:mx-28 md:mx-28">
                    {renderInput({
                      label: "RIF",
                      name: "rif",
                      value: rif,
                      onChange: handleRifChange,
                      readOnly: true,
                      type: "text",
                      uppercase: false,
                    })}
                    {renderInput({
                      label: "Contribuyente",
                      name: "userName",
                      value: name,
                      onChange: handleNameChange,
                      readOnly: true,
                      type: "text",
                      uppercase: true,
                    })}
                  </div>
                  <div className="py-4 ">
                    <div className="items-start justify-center pt-2  text-xs sm:text-2xl md:text-2xl flex text-slate-600 font-montserrat ">
                      Registro de Tasa
                    </div>
                  </div>
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs  sm:text-xl md:text-xl font-montserrat">
                          Tipo de Tasa
                        </label>
                      </div>
                      <div className="w-2/3">
                        <select
                          className="w-full text-xs sm:text-2xl md:text-2xl colorInput bg-opacity-30 bg-stone-400 placeholder:text-blue-900 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                          name="servicio"
                          value={servicio}
                          onChange={handleServicioChange}
                          disabled={false}
                        >
                          <option value="" disabled>
                            Seleccione
                          </option>
                          <option value="by_taxpayer">Por Contribuyente</option>
                          <option value="by_lae">
                            Por Licencia de Actividades Económicas
                          </option>
                          <option value="by_property">
                            Por Inmuebles Urbanos y Periurbanos
                          </option>
                          <option value="by_vehicle">Por Vehículos</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  {servicioError && (
                    <p className="text-red-600  flex justify-center ml-20 text-xs sm:text-xl md:text-xl">
                      {servicioError}
                    </p>
                  )}
                  {servicio && servicio !== "by_taxpayer" && (
                    <div className="sm:mx-28 md:mx-28 mx-2">
                      <div className="flex items-center mb-5">
                        <div className="w-1/3 text-left pr-5">
                          <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                            {textoLabel}
                          </label>
                        </div>
                        <div className="w-2/3">
                          <select
                            className="w-full text-xs sm:text-2xl md:text-2xl colorInput bg-opacity-30 bg-stone-400 placeholder:text-blue-900 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium text-blue-900"
                            name="licencia"
                            value={licencia}
                            onChange={handleLicenciaChange}
                            disabled={false}
                          >
                            <option value="" disabled>
                              seleccione una opción
                            </option>
                            {records.map((record) => (
                              <option key={record.id} value={record.id}>
                                {record.code}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      {licenciaError && (
                        <p className="text-red-600  flex justify-center ml-20 text-xs sm:text-xl md:text-xl">
                          {licenciaError}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="sm:mx-28 md:mx-28 mx-2">
                    {(servicio === "by_taxpayer" ||
                      (licencia && servicio !== "by_taxpayer")) && (
                      <div>
                        {products &&
                          products.map((product) => (
                            <div key={product.id}>
                              <div className="flex items-center mb-5">
                                <div className="w-2/3 text-left pr-5">
                                  <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                                    {product.name}
                                  </label>
                                </div>

                                <div className="w-2/1 ml-20">
                                  {/* <label className="containers">
                                <input
                                  type="checkbox"
                                  name="check"
                                  onChange={handleRepresentativeChange}
                                  checked={representative}
                                  disabled={
                                    true
                                      ? ocupation === "representative"
                                      : false
                                  }
                                />
                                <div className="checkmark"></div>
                              </label> */}
                                  <label className="containers">
                                    <input
                                      name={`check_${product.id}`}
                                      onClick={() => handleProduct(product.id)}
                                      checked={product.check}
                                      type="checkbox"
                                      readOnly={true}
                                    />
                                    <div className="checkmark"></div>
                                  </label>
                                </div>
                              </div>
                            </div>
                          ))}
                        {productoError && (
                          <p className="text-red-600  flex justify-center ml-20 text-xs sm:text-xl md:text-xl">
                            {productoError}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {isOpen && (
                    <Modal
                      isVisible={showModal}
                      onClose={() => setShowModal(false)}
                    />
                  )}
                </div>
                <div className=" mt-1 sm:mt-10 md:mt-10 mb-8 flex justify-center items-center">
                  <button
                    type="button"
                    className="bg-red-500 text-xs sm:text-xl md:text-xl text-white font-bold py-2 px-4 rounded-3xl ml-0"
                    onClick={(event) => {
                      event.preventDefault();
                      if (typeof servicio !== "string" || !servicio.trim()) {
                        setServicioError("Debe seleccionar el tipo de Tasa.");
                        return; // Evita que el usuario avance si hay errores
                      }
                      setServicioError("");

                      if (servicio !== "by_taxpayer") {
                        if (typeof licencia !== "string" || !licencia.trim()) {
                          setLicenciaError(
                            `Debe seleccionar una ${textoLabel}.`
                          );
                          return; // Evita que el usuario avance si hay errores
                        }
                        setLicenciaError("");
                      }

                      if (
                        products.filter((product) => product.check).length === 0
                      ) {
                        setProductoError(
                          "Debe seleccionar al menos un producto."
                        );
                        return; // Evita que el usuario avance si hay errores
                      }

                      setProductoError("");

                      setShowModal(true);
                    }}
                  >
                    ENVIAR
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
      <FooterEn />
    </>
  );
}
