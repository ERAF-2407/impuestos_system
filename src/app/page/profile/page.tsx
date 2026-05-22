"use client";
import { useSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import axios from "axios";
import jwt from "jsonwebtoken";
import FooterEn from "@/app/components/Footer/FooterEn";
import {
  faEnvelope,
  faPenToSquare,
  faPlus,
  faUser,
  faStore,
  faBuilding,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import LoadingOverlay from "@/app/components/Loader";
import { useState, useEffect, useContext } from "react";
import Link from "next/link";
import Carga from "@/app/components/Carga";
import { GlobalContext } from "@/app/context/GlobalContext";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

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
  total_payment?: string;
}

interface UserSession {
  user: {
    email?: string;
    fullname?: string;
    user_id?: number;
    taxpayer_id?: string;
    taxpayer_session?: string;
    session_id?: string;
    csrf_token?: string;
    check?: string;
    params?: { [key: string]: any };
  };
}

type Personal = {
  id: number;
  name: string;
  rif: string;
  data?: { [key: string]: any };
};

type Legal = {
  id: number;
  name: string;
  rif: string;
  state: string;
  phone: string;
  data?: { [key: string]: any };
};

const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;

function ProfilePage() {
  useDocumentTitle("Gestión de Cuentas");

  const { dispatch } = useContext(GlobalContext);

  const updateValue = (newValue: any) => {
    dispatch({ type: "UPDATE_VALUE", payload: newValue });
  };

  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [selectedCardId, setSelectedCardId] = useState(null);
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  const [personalSignatures, setPersonalSignatures] = useState<Personal[]>([]);
  const [legalAccounts, setLegalAccounts] = useState<Legal[]>([]);
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };

  // const manejarClick = () => {
  //   setIsLoading(true); // Inicia la carga
  //   router.push("/page/profile/record");
  // };

  const fetchData = async (url: any, data: any) => {
    try {
      const response = await axios.post(url, data, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.data.result) {
        return JSON.parse(response.data.result);
      }
    } catch (error) {
      // console.error("Error fetching data:", error);
      return null;
    }
  };

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        const fetchTaxpayer = async () => {
          const data = {
            taxpayer_id: session.user.taxpayer_id,
            taxpayer_session: session.user.taxpayer_session,
            account: true,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/profile`, { token });
          if (result) {
            setTaxpayer(result.taxpayer);
            setTaxpayerSession(result.taxpayer_session);
            const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
            const consult = {
              taxpayer_id: session.user.taxpayer_id,
              rif: result.taxpayer.rif,
            };
            const token = jwt.sign(consult, `${secretKey}`);
            const resultsignature = await fetchData(
              `${url}/website/get/personal/signature`,
              { token }
            );
            if (resultsignature) {
              setPersonalSignatures(resultsignature.signature);
            }
            const legalAccounts = await fetchData(
              `${url}/website/get/legal/account`,
              { token }
            );
            if (legalAccounts.status) {
              setLegalAccounts(legalAccounts.legal_accounts);
            }
          }
        };
        fetchTaxpayer();
      }
    }
  }, [session, router]);

  const changeTaxpayer = async (id: any, profile: boolean) => {
    try {
      // Actualiza el estado de la tarjeta seleccionada
      setSelectedCardId(id);

      const data = {
            taxpayer_id: id
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/get/is_retention`, {
            token,
          });
      let params = session.user.params || {};
      if (result.status) { 
        params.is_retention = result.ret;
      }

      const resNext = await signIn("credentials", {
        user_id: session.user.user_id,
        fullname: session.user.fullname,
        session_id: session.user.session_id,
        csrf_token: session.user.csrf_token,
        check: session.user.check,
        email: session.user.email,
        taxpayer_id: session.user.taxpayer_id,
        taxpayer_session: id,
        redirect: false,
        profile: profile,
        params: params
          ? JSON.stringify(params)
          : "{}",
      });
      console.log(resNext);
      if (resNext?.error) {
        if (resNext?.error) console.error(resNext.error as string);
      }

      if (resNext?.ok) return router.push("/page/profile");
    } catch (error) {
      console.error(error);
    }
  };

  // console.log(session.user.taxpayer_id);

  if (!taxpayer) {
    return <LoadingOverlay />;
  }
  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }
  return (
    <>
      {isLoading && <Carga />}
      <NameTaxpayer data={taxpayerSession} />
      <div className="flex flex-wrap justify-center w-full mb-20 ">
        <div className="bg-gray-100 shadow-lg rounded-lg p-2 w-full sm:m-10  md:m-10 m-8 max-w-6xl pb-20">
          <div className="flex flex-col items-center justify-center">
            <h1 className="font-bold text-sm sm:text-2xl md:text-3xl text-slate-600 sm:mb-10 md:mb-10 my-2.5 mb-10">
              <b>Contribuyentes</b>
            </h1>
            <div className="flex flex-wrap justify-center w-full space-x-4 space-y-1 gap-14 sm:gap-10 md:gap-10">
              <div className="relative  transition-all duration-300 shadow-lg hover:scale-125 rounded-xl h-56 w-56">
                <div
                  className={`cursor-pointer rounded-xl overflow-hidden bg-slate-300 relative text-center pt-12 p-4 items-center flex flex-col max-w-sm shadow-lg hover:shadow-slate-500 transition-all duration-100 h-60 w-56  ${
                    selectedCardId === Number(session.user.taxpayer_id)
                      ? "border-4 border-blue-900"
                      : ""
                  }`}
                  onClick={(e) => {
                    e.preventDefault();
                    changeTaxpayer(Number(session.user.taxpayer_id), true);
                  }}
                >
                  <div className="flex justify-center ml-1 text-blue-900 group-hover:scale-105 transition-all">
                    <FontAwesomeIcon
                      icon={faUser}
                      className="w-10 h-10 sm:w-16 sm:h-20 md:w-16 md:h-20 size-20"
                      size="5x"
                    />
                  </div>
                  <div className="group-hover:pb-10 transition-all duration-100 delay-200">
                    <h1 className="font-semibold text-blue-900 text-xs  sm:text-sm md:text-sm mt-2">
                      {taxpayer.rif}
                    </h1>
                    <p className="text-blue-900 sm:text-sm md:text-sm text-xs   font-semibold">
                      {taxpayer.name.toLocaleUpperCase()}
                    </p>
                    <div className="text-blue-900 text-xs pt-2">
                      <table className="w-44">
                        <tbody>
                          <tr>
                            <td className="text-left font-bold">Por Pagar:</td>
                            <td className="text-right">
                              {taxpayer.total_payment} UCD
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                <div className="absolute -top-9 right-2     ">
                  <a href="/page/profile/record">
                    <ul className="wrapper">
                      <li className="icon instagram border-2 border-slate-400 hover:border-slate-100 bg-slate-500">
                        <FontAwesomeIcon
                          icon={faPenToSquare}
                          className="text-white ml-0.5 "
                        />
                        <span className="tooltip">Editar</span>
                      </li>
                    </ul>
                  </a>
                </div>
              </div>

              {personalSignatures &&
                personalSignatures.map((signature) => (
                  <div
                    className="relative transition-all duration-300 shadow-lg hover:scale-125 rounded-xl h-56 w-56 "
                    key={signature.id}
                  >
                    <div
                      className={` cursor-pointer rounded-xl overflow-hidden bg-slate-300 relative text-center p-4 items-center flex flex-col max-w-sm shadow-lg hover:shadow-slate-500 transition-all duration-100  h-60 w-56   ${
                        selectedCardId === Number(signature.id)
                          ? "border-4 border-blue-900"
                          : ""
                      }`}
                      onClick={() => changeTaxpayer(signature.id, false)} // Aquí es donde agregamos el evento onClick
                    >
                      <div className="text-blue-900 group-hover:scale-105 transition-all">
                        <FontAwesomeIcon
                          icon={faStore}
                          className="w-10 h-10 sm:w-16 sm:h-20 md:w-16 md:h-20 size-20"
                          size="5x"
                        />
                      </div>
                      <div className="group-hover:pb-10 transition-all duration-500 delay-200">
                        <h1 className="font-semibold text-blue-900 sm:text-sm md:text-sm text-xs mt-2">
                          {signature.rif}
                        </h1>
                        <p className="text-blue-900  sm:text-sm md:text-sm text-xs  font-semibold">
                          {signature.name}
                        </p>
                        <div className="text-blue-900 text-xs pt-2">
                          <table className="w-44">
                            <tbody>
                              <tr>
                                <td className="text-left font-bold">
                                  Inmuebles:
                                </td>
                                <td className="text-right">
                                  {signature.data?.count_property}
                                </td>
                              </tr>
                              <tr>
                                <td className="text-left font-bold">
                                  Vehículos:
                                </td>
                                <td className="text-right">
                                  {signature.data?.count_vehicles}
                                </td>
                              </tr>
                              <tr>
                                <td className="text-left font-bold">
                                  Licencias:
                                </td>
                                <td className="text-right">
                                  {signature.data?.count_licenses}
                                </td>
                              </tr>
                              <tr>
                                <td className="text-left font-bold">
                                  Por Pagar:
                                </td>
                                <td className="text-right">
                                  {signature.data?.total_payment} UCD
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                    <div className="absolute -top-10 right-1     ">
                      <button
                        onClick={() => {
                          setIsLoading(true);
                          updateValue({ id: signature.id });
                          router.push(
                            "/page/accountManagement/personalSignature/record"
                          );
                        }}
                      >
                        <ul className="wrapper">
                          <li className="icon instagram border-2 border-slate-400 hover:border-slate-100 bg-slate-500">
                            <FontAwesomeIcon
                              icon={faPenToSquare}
                              className="text-white ml-0.5 "
                            />
                            <span className="tooltip">Editar</span>
                          </li>
                        </ul>
                      </button>
                    </div>
                  </div>
                ))}
              {legalAccounts &&
                legalAccounts.map((legalAccount) => (
                  <div
                    className="relative transition-all duration-300 shadow-lg hover:scale-125 rounded-xl h-56 w-56 "
                    key={legalAccount.id}
                  >
                    <div
                      className={`cursor-pointer rounded-xl overflow-hidden bg-slate-300 relative text-center p-4 items-center flex flex-col max-w-sm  transition-all duration-100 shadow-lg hover:shadow-slate-500 h-60 w-56   ${
                        selectedCardId === Number(legalAccount.id)
                          ? "border-4 border-blue-900"
                          : ""
                      }`}
                      onClick={() => changeTaxpayer(legalAccount.id, false)} // Aquí es donde agregamos el evento onClick
                    >
                      <div className="text-blue-900 group-hover:scale-105 transition-all">
                        <FontAwesomeIcon
                          icon={faBuilding}
                          className="w-10 h-10 sm:w-16 sm:h-20 md:w-16 md:h-20 size-20"
                          size="5x"
                        />
                      </div>
                      <div className="group-hover:pb-10 transition-all duration-500 delay-200">
                        <h1 className="font-semibold text-blue-900 sm:text-sm md:text-sm text-xs mt-2">
                          {legalAccount.rif}
                        </h1>
                        <p className="text-blue-900 sm:text-sm md:text-sm text-xs font-semibold">
                          {legalAccount.name}
                        </p>
                        <div className="text-blue-900 text-xs pt-2">
                          <table className="w-44">
                            <tbody>
                              <tr>
                                <td className="text-left font-bold">
                                  Inmuebles:
                                </td>
                                <td className="text-right">
                                  {legalAccount.data?.count_property}
                                </td>
                              </tr>
                              <tr>
                                <td className="text-left font-bold">
                                  Vehículos:
                                </td>
                                <td className="text-right">
                                  {legalAccount.data?.count_vehicles}
                                </td>
                              </tr>
                              <tr>
                                <td className="text-left font-bold">
                                  Licencias:
                                </td>
                                <td className="text-right">
                                  {legalAccount.data?.count_licenses}
                                </td>
                              </tr>
                              <tr>
                                <td className="text-left font-bold">
                                  Por Pagar:
                                </td>
                                <td className="text-right">
                                  {legalAccount.data?.total_payment} UCD
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        {/* <p className="text-blue-900 text-xs flex justify-start">
                          Por Pagar: {legalAccount.data?.total_payment} Bs
                        </p>
                        <p className="text-blue-900 text-xs flex justify-start">
                          Inmuebles: {legalAccount.data?.count_property}
                        </p>
                        <p className="text-blue-900 text-xs flex justify-start">
                          Vehículos: {legalAccount.data?.count_vehicles}
                        </p>
                        <p className="text-blue-900 text-xs flex">
                          Licencias: {legalAccount.data?.count_licenses}
                        </p> */}
                      </div>
                    </div>
                    <div className="absolute -top-10 right-1     ">
                      <button
                        onClick={() => {
                          setIsLoading(true);
                          updateValue({ id: legalAccount.id });
                          router.push(
                            "/page/accountManagement/legalAccount/record"
                          );
                        }}
                      >
                        <ul className="wrapper">
                          <li className="icon instagram border-2 border-slate-400 hover:border-slate-100 bg-slate-500">
                            <FontAwesomeIcon
                              icon={faPenToSquare}
                              className="text-white ml-0.5 "
                            />
                            <span className="tooltip">Editar</span>
                          </li>
                        </ul>
                      </button>
                    </div>
                  </div>
                ))}
              {/* <div className="rounded-xl overflow-hidden bg-slate-300 relative text-center p-2 items-center flex flex-col max-w-sm hover:shadow-2xl transition-all duration-500 shadow-xl min-h-[200px] w-56 ">
                <div className="text-blue-900 group-hover:scale-105 transition-all">
                  <FontAwesomeIcon
                    icon={faUser}
                    className="w-16 h-16"
                    size="4x"
                  />
                </div>
                <div className="group-hover:pb-10 transition-all duration-500 delay-200 flex-grow space-x-4">
                  <h1 className="font-semibold text-blue-900">J313226114</h1>

                  <p className="text-blue-900 text-xs font-semibold text-justify">
                    CENTRO DE COPIADO GIRARDOT CA
                  </p>
                  <div className="-mt-0">
                    <p className="text-blue-900 text-xs flex justify-start">
                      Por Pagar: 1.460,00
                    </p>
                    <p className="text-blue-900 text-xs flex justify-start">
                      Licencias:1
                    </p>
                    <p className="text-blue-900 text-xs flex justify-start">
                      Declaraciones: 5
                    </p>
                    <p className="text-blue-900 text-xs flex">Vehículos: 2</p>
                    <p className="text-blue-900 text-xs flex">
                      Tramites tributarios: 2
                    </p>
                  </div>
                </div>
              </div> */}
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  router.push(
                    "/page/accountManagement/personalSignature/create/"
                  );
                }}
              >
                <div className="rounded-xl overflow-hidden bg-slate-300 relative text-center p-4 items-center flex flex-col max-w-sm shadow-lg hover:shadow-slate-500 transition-all duration-500  h-60 w-56 hover:scale-125  mt-2">
                  <div className="text-slate-300 group-hover:scale-105 transition-all">
                    <FontAwesomeIcon
                      icon={faPlus}
                      className="w-10 h-10 sm:w-16 sm:h-16 md:w-16 md:h-16 bg-blue-900 rounded-full mt-10 size-20"
                      size="4x"
                    />
                  </div>
                  <div className="group-hover:pb-10 transition-all duration-500 delay-200">
                    <h1 className="font-semibold text-blue-900 mt-2">
                      AGREGAR FIRMA PERSONAL
                    </h1>
                  </div>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  router.push("/page/accountManagement/legalAccount/create/");
                }}
              >
                <div className="rounded-xl overflow-hidden bg-slate-300 relative text-center p-4 items-center flex flex-col max-w-sm shadow-lg hover:shadow-slate-500 transition-all duration-500  h-60 w-56 hover:scale-125 mt-2">
                  <div className="text-slate-300 group-hover:scale-105 transition-all">
                    <FontAwesomeIcon
                      icon={faPlus}
                      className="w-10 h-10 sm:w-16 sm:h-16 md:w-16 md:h-16 bg-blue-900 rounded-full mt-8"
                      size="4x"
                    />
                  </div>
                  <div className="group-hover:pb-10 transition-all duration-500 delay-200 ">
                    <h1 className="font-semibold text-blue-900 mt-2">
                      AGREGAR CUENTA JURÍDICA
                    </h1>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
      <FooterEn />
    </>
  );
}

export default ProfilePage;
