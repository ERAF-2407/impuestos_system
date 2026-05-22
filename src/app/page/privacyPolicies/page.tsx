"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect } from "react";
import Footer from "@/app/components/Footer/Footer";
import LoadingOverlay from "@/app/components/Loader";
import { useSession } from "next-auth/react";
import FooterEn from "@/app/components/Footer/FooterEn";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";

type Townhall = {
  name: string;
};

export default function PrivacyPolicies() {
  useDocumentTitle("Políticas de Privacidad");

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [townhall, setTownhall] = useState<Townhall>();
  const { data: session } = useSession();

  useEffect(() => {
    const fetchTownhall = async () => {
      const result = await fetchData(`${url}/website/get/townhall`, {});
      if (result.status) {
        setTownhall(result.data);
      }
    };
    fetchTownhall();
  }, [url]);

  if (!townhall) {
    return <LoadingOverlay />;
  }
  return (
    <>
      <div className="flex flex-col min-h-screen ">
        <div className="flex-grow  ">
          <div className="container mx-auto overflow-y-hidden ">
            <div className="flex justify-center">
              <div className="w-full md:w-11/12 mt-16 text-blue-900">
                <h1 className="text-center text-5xl">
                  Sistema de Tributos Municipales
                </h1>

                <h2 className="text-center text-2xl mt-4">{townhall.name}</h2>
                <br />
                <h4 className="text-center font-bold text-2xl mt-2">
                  Políticas de Privacidad
                </h4>
              </div>
            </div>
            <div className="overflow-y-scroll   max-h-[396px] w-full mt-10  p-10">
              <p className="text-center mb-4">
                <strong>Política de privacidad para Guiriri Cloud</strong>
              </p>

              <p className="text-justify mb-4">
                <span className="font-normal">
                  Para Guiriri Cloud la Política de Privacidad tiene como objeto
                  informarle acerca de cómo recopilamos, seguimos y compartimos
                  su información y de cómo nos comprometemos a la protección de
                  sus datos. Esta información es importante, esperamos que
                  dedique el tiempo necesario a leerla. Su privacidad es muy
                  importante para nosotros.
                </span>
              </p>

              <p className="text-justify mb-4">
                <span className="font-normal">
                  Esta política puede ser modificada, ya sea por el uso de
                  nuevas tecnologías de procesamiento de información, o cambios
                  que pudiéramos introducir en nuestra aplicación y a nuestras
                  herramientas de comunicación. Todas las veces que modifiquemos
                  esta política lo comunicaremos, de manera que pueda estar
                  siempre al tanto de la misma.
                </span>
              </p>

              <p className="text-justify mb-4">
                <strong>
                  Confidencialidad del tratamiento de los datos personales
                </strong>
              </p>

              <p className="text-justify mb-4">
                <span className="font-normal">
                  Aseguramos la confidencialidad de los datos personales de los
                  usuarios que se registren en la aplicación Guiriri Cloud
                  mediante el o los formulario(s) establecido(s) para esos
                  efectos. Sin perjuicio de sus facultades legales, sólo
                  efectuaremos tratamiento de datos personales respecto a
                  aquellos que han sido entregados voluntariamente por los
                  usuarios en los referidos formularios.
                </span>
              </p>

              <p className="text-justify mb-4">
                <strong>Seguridad de su información personal</strong>
              </p>

              <p className="text-justify mb-4">
                <span className="font-normal">
                  Sus datos personales le corresponden sólo a usted y Guiriri
                  Cloud es responsable de no revelar ninguna clase de
                  información que le pertenezca. Para ello, se usan los sistemas
                  más avanzados y se actualizan constantemente para asegurar que
                  no existan accesos no autorizados. Como excepción sólo
                  compartiremos sus datos personales por motivos legales. En
                  este caso, sólo si consideramos de buena fe que existe una
                  necesidad razonable de acceder a dichos datos o utilizarlos,
                  ya sea para cumplir con cualquier legislación o normativa, o
                  atender a requerimientos legales, para cumplir con
                  investigaciones de posibles infracciones y para proteger los
                  derechos de los usuarios en la medida exigida por la
                  legislación aplicable.
                </span>
              </p>

              <p className="text-justify mb-4">
                <strong>Obtención de su información</strong>
              </p>

              <p className="text-justify mb-4">
                <span className="font-normal">
                  Sus datos personales consignados en esta aplicación son
                  suministrados por usted mismo, haciendo uso entero de su
                  libertad. La información aquí almacenada sólo comprende datos
                  básicos ingresados mediante formularios de registro u otros
                  similares.
                </span>
              </p>

              <p className="text-justify mb-4">
                <strong>Uso de la información recogida</strong>
              </p>

              <p className="text-justify mb-4">
                <span className="font-normal">
                  Los datos personales de los usuarios serán utilizados para el
                  cumplimiento de los fines indicados en el formulario
                  correspondiente y siempre dentro de la competencia y
                  atribuciones de Guiriri Cloud, permitiendo gestionar su
                  compromiso tributario con el municipio con la cual podrá
                  registrar patentes, realizar sus declaraciónes de ingresos
                  brutos y pagar sus tributos en línea sin necesidad de moverse
                  de su casa. Al proporcionarnos sus datos personales, estando
                  de acuerdo con la Política de Privacidad aquí consignada, nos
                  autoriza para el siguiente uso y tratamiento de su
                  información:
                </span>
              </p>

              <p className="text-justify mb-2">
                <span className="font-normal">
                  a) Para el fin mismo por lo cual se ha suministrado;
                </span>
              </p>
              <p className="text-justify mb-2">
                <span className="font-normal">
                  b) Para considerarlo dentro de nuestras estadísticas de
                  tráfico, información estadística elaborada a partir de los
                  datos personales de los usuarios, sin el consentimiento
                  expreso del titular, aunque de dichos datos no sea posible
                  identificar individualmente a los titulares;
                </span>
              </p>
              <p className="text-justify mb-2">
                <span className="font-normal">
                  c) Para orientar mejor los servicios aquí ofrecidos y
                  valorarlos a su criterio y
                </span>
              </p>
              <p className="text-justify mb-2">
                <span className="font-normal">
                  d) Para mantener informado a nuestros usuarios sobre su
                  histórico de pagos, declaraciónes y le mantendrá informado de
                  las fechas de corte para que pueda mantenerse al día.
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className="mt-auto">
          {!session && <Footer />}
          {session && <FooterEn />}
        </div>
      </div>
    </>
  );
}
