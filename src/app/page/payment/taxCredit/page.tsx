"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import FooterEn from "@/app/components/Footer/FooterEn";
import { useRouter } from "next/navigation";
import ModalTaxCredit from "@/app/components/Modal/ModalTaxCredit";
import LoadingOverlay from "@/app/components/Loader";
import TableComponent from "@/app/components/Table/Table";
import Carga from "@/app/components/Carga";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useSession } from "next-auth/react";
import jwt from "jsonwebtoken";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

type Townhall = {
  name: string;
};

type Credit = {
  name: string;
  id: number;
  amount: string;
  ucd: string;
};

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
    profile?: string;
    params?: { [key: string]: any };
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

export default function TaxCredit() {
  useDocumentTitle("Crédito Fiscal del Contribuyente");
 
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [showModalTaxCredit, setShowModalTaxCredit] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [credits, setCredits] = useState<Credit[]>([]);
  const [townhall, setTownhall] = useState<Townhall>();
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null,
  );

  const columns = [
    // {label: "ID", key: "id",},
    { label: "CONTRIBUYENTE", key: "taxpayer" },
    { label: "NÚMERO DE REFERENCIA", key: "reference_number" },
    { label: "FECHA DE PAGO", key: "payment_date" },
    { label: "MONTO DEPOSITADO", key: "amount_deposited" },
    { label: "REMANENTE", key: "remaining_amount" },
    { label: "ESTADO", key: "state" },
  ];

  useEffect(() => {
    const fetchTownhall = async () => {
      const result = await fetchData(`${url}/website/get/townhall`, {});
      if (result.status) {
        setTownhall(result.data);
      }
    };
    fetchTownhall();
  }, [url]);

  // useEffect(() => {
  //   const fetchRates = async () => {
  //     const result = await fetchData(`${url}/website/taxpayer/credit`, {});
  //     console.log(result);

  //     if (result.status) {
  //       setCredits(result.data);
  //     }
  //   };
  //   fetchRates();
  // }, [url]);

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      }
      // else if (session.user.profile === "true") {
      //   return;
      // }
      else {
        if (!session?.user?.params?.disable_tax_credit_menu) {
          router.push("/");
          return;
        }
        const fetchTaxpayer = async () => {
          const data = {
            taxpayer_id: session.user.taxpayer_id,
            taxpayer_session: session.user.taxpayer_session,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/profile`, { token });
          if (result) {
            setTaxpayerSession(result.taxpayer_session);
          }
        };
        const fetchCredit = async () => {
          const data = {
            taxpayer_id: session.user.taxpayer_session,
          };
          const token = jwt.sign(data, `${secretKey}`);
          const result = await fetchData(`${url}/website/taxpayer/credit`, {
            token,
          });
          if (result.status) {
            setCredits(result.data);
          }
        };
        fetchTaxpayer();
        fetchCredit();
      }
    }
  }, [session, router, secretKey, url]);

  function getModalTaxCredit() {
    setShowModalTaxCredit(true);
  }

  if (!credits) {
    return <LoadingOverlay />;
  }

  if (!townhall) {
    return <LoadingOverlay />;
  }

  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  return (
    <>
      {isLoading && <Carga />}

      <div className="ml-2 mt-2 sm:mt-1 sm:ml-3 md:ml-64 md:mt-10 flex justify-start text-slate-500">
        <NameTaxpayer data={taxpayerSession} />
      </div>

      <section className="isolate bg-white px-2 md:px-10 sm:px-5 py-4  sm:py-4 lg:px-8 flex flex-col items-center">
        <div
          className="flex-grow  
           sm:ml-8 md:ml-8 flex justify-start sm:text-2xl md:text-3xl text-xl text-slate-500"
        >
          <b> Crédito Fiscal del Contribuyente </b>
        </div>
        <div className="container overflow-hidden">
          <div className="w-full md:w-full lg:w-full">
            <div
              className="bg-slate-300 bg-opacity-60 text-white  px-2 md:px-10 sm:px-5 rounded-md mt-6 sm:py-14
            py-4 md:py-14
            "
            >
              <div className="overflow-x-auto">
                <TableComponent
                  columns={columns}
                  data={credits}
                  route={""}
                  onRowClick={() => {
                    return;
                  }}
                />
              </div>
              <div className="-mt-20 sm:-mt-20 md:-mt-9"></div>
              <button
                type="button"
                onClick={getModalTaxCredit}
                className="text-white  bg-red-500 sm:mt-10  mt-12 md:mt-10 rounded-lg sm:text-sm md:text-lg text-xs px-4 py-2 text-center"
              >
                Añadir Registro
              </button>
            </div>
          </div>
        </div>
      </section>

      <ModalTaxCredit
        isVisible={showModalTaxCredit}
        onClose={() => setShowModalTaxCredit(false)}
        taxpayerId={Number(session.user.taxpayer_session)}
        // onAddAssoc={}
      />
      <FooterEn />
    </>
  );
}
