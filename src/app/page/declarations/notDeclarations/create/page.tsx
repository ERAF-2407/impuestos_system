"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect, useContext, useCallback, useRef } from "react";
import Footer from "@/app/components/Footer/Footer";
import LoadingOverlay from "@/app/components/Loader";
import Link from "next/link";
import { faArrowLeftLong } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Modal from "@/app/components/Modal/Modal";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";
import { GlobalContext } from "@/app/context/GlobalContext";
import TableComponent from "@/app/components/Table/Table";
import SimpleTable from "@/app/components/Table/SimpleTable";
import ModalDeclarations from "@/app/components/Modal/ModalDeclarations";
import { log } from "console";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import ValidateDeclaration from "@/app/components/ValidateDeclaration";
import { Checkbox } from "@nextui-org/react";
import RequisitoItem from "@/app/components/RequisitoItem";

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

// interface DeclarationsLine {
//     line_ea_code: string;
//     line_ea_name: string;
//     line_declared_amount: string;
//     line_amount: Number;
//     line_minimun_amount: Number;
//     line_bs_amount: Number;
//     line_ptr_amount: Number;

//   }

interface RecordDeclared {
  id: number;
  type_patent: string;
  IrConfigParaValuesBoolean: boolean;
  code: string;
  state: string;
  time_declaration: string;
  taxpayer_id: number;
  taxpayer_name: string;
  rif: string;
  patent_code: string;
  total_amount: number;
  bs_amount: number;
  ptr_amount: number;
  declaration_date: string;
  visual_retention?: string;
  declarations_lines: DeclarationsLine[];
}
let columns_declarations = [
  // {label: "ID", key: "id",},
  { label: "Código", key: "line_ea_code" },
  { label: "Actividad Económica", key: "line_ea_name" },
  // {label: "Monto a Declarar", key: "amount_to_declared",},
  // {label: "Monto Deducible", key: "amount_discount",},
  // {label: "Monto Declarado", key: "amount_declared",},
];

interface RecordDataCalculate {
  [key: string]: any;
}

interface RecordDataTotals {
  [key: string]: any;
}

interface DeclarationsLine {
  [key: string]: any;
}


export default function RecordDeclarationsNotDeclared() {
  useDocumentTitle("Declararaciones Sin Declarar");

  const [showModalDeclarations, setShowModalDeclarations] = useState(false);
  const [sendInvalidDataError, setSendInvalidDataError] = useState("");
  const [messsageDeclarationPriorityError, setMesssageDeclarationPriorityError] = useState("");
  // const { id } = useParams();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const { state, dispatch } = useContext(GlobalContext);

  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );
  // Referencia al input real
  const inputRetentionCheckerRef = useRef<any>(null);
  const [fileRetentionChecker, setFileRetentionChecker] = useState([]);
  const [showRetention, setShowRetention] = useState(false);
  const [retentionData, setRetentionData] = useState<any>({
    retention_amount: null,
    file: null
  });

  // const getId = () => {
  //   if (state.value === null) {
  //     router.push("/page/declarations/declared");
  //   } else if (!state.value) {
  //     router.push("/page/declarations/declared");
  //   } else {
  //     return state.value.id;
  //   }
  // };

  const getId = useCallback(() => {
    if (state.value === null || !state.value) {
      router.push("/page/declarations/declared");
    } else {
      return state.value.id;
    }
  }, [state.value, router]);

  const [record, setRecord] = useState<RecordDeclared | null>(null);
  const [recordDataCalculate, setRecordDataCalculate] = useState<
    RecordDataCalculate[] | null
  >(null);
  const [recordDataTotals, setRecordDataTotals] = useState<
    RecordDataTotals[] | null
  >(null);

  const [declarationsLines, setDeclarationsLines] = useState<
    DeclarationsLine[]
  >(record?.declarations_lines || []);
  // Manejo del switch de 'Comprobante de retenciones'
  const [isActiveRetention, setIsActiveRetention] = useState<boolean>(false)

  // State para los requisistos de la declaracion
  const [requirements, setRequirements] = useState<any[]>([]);
  const [requirementsData, setRequirementsData] = useState<any>([]);

  // Manejo de cambios en el input
  // const handleInputChange = (index: number, key: string, value: string) => {
  //   const verificator = Number(value);

  //   const updatedLines = [...declarationsLines];
  //   updatedLines[index][key] = value; // Actualiza el valor del input en el estado local
  //   setDeclarationsLines(updatedLines); // Actualiza el estado con la nueva lista
  //   if (value != "0") {
  //     if (!verificator) {
  //       setSendInvalidDataError("Verifique los datos.");
  //       const updatedLines = [...declarationsLines];
  //       updatedLines[index][key] = ""; // Actualiza el valor del input en el estado local
  //       setDeclarationsLines(updatedLines);
  //       return;
  //     }
  //   }

  //   setSendInvalidDataError("");
  // };

  // Función para formatear números
  const formatNumber = (value: string): string => {
    // Remover todos los caracteres no numéricos
    const cleanValue = value.replace(/\D/g, "");

    // Si está vacío, retornar vacío
    if (!cleanValue) return "";

    // Convertir a número y dividir entre 100 para los decimales
    const number = parseFloat(cleanValue) / 100;

    // Formatear con separadores de miles y decimales
    return number.toLocaleString("es-ES", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Función para limpiar el formato CORREGIDA
  const cleanNumberFormat = (formattedValue: string): string => {
    // Primero remover todos los puntos de miles
    const withoutThousands = formattedValue.replace(/\./g, "");
    // Luego reemplazar la coma decimal por punto
    return withoutThousands.replace(",", ".");
  };

  const handleInputChange = (index: number, key: string, value: string) => {
    if (key === "amount_declared") {
      // Permitir solo números, punto y coma
      const cleanedValue = value.replace(/[^\d,.]/g, "");

      if (cleanedValue === "") {
        const updatedLines = [...declarationsLines];
        updatedLines[index][key] = "";
        setDeclarationsLines(updatedLines);
        setSendInvalidDataError("");
        return;
      }

      // Aplicar formato al número
      const formattedValue = formatNumber(cleanedValue);

      const updatedLines = [...declarationsLines];
      updatedLines[index][key] = formattedValue;
      setDeclarationsLines(updatedLines);

      // Verificar si el valor numérico es válido
      const numericValue = cleanNumberFormat(formattedValue);
      const verificator = Number(numericValue);

      // DEBUG: Agrega esto para ver qué está pasando
      // console.log(
      //   "Formatted:",
      //   formattedValue,
      //   "Clean:",
      //   numericValue,
      //   "Number:",
      //   verificator
      // );

      if (isNaN(verificator)) {
        setSendInvalidDataError("Verifique los datos.");
        const updatedLines = [...declarationsLines];
        updatedLines[index][key] = "";
        setDeclarationsLines(updatedLines);
        return;
      }

      setSendInvalidDataError("");
    }
  };

  const handleInputToDeclaredChange = (
    index: number,
    key: string,
    value: string
  ) => {
    const verificator = Number(value);

    const updatedLines = [...declarationsLines];
    updatedLines[index][key] = value; // Actualiza el valor del input en el estado local
    let calculateAmountDeclare =
      updatedLines[index][key] - updatedLines[index]["amount_discount"];

    if (calculateAmountDeclare >= 0) {
      updatedLines[index]["amount_declared"] = calculateAmountDeclare;
    } else {
      updatedLines[index]["amount_declared"] = 0;
    }
    setDeclarationsLines(updatedLines); // Actualiza el estado con la nueva lista
    if (value != "0") {
      if (!verificator) {
        setSendInvalidDataError("Verifique los datos.");
        const updatedLines = [...declarationsLines];
        updatedLines[index][key] = ""; // Actualiza el valor del input en el estado local
        setDeclarationsLines(updatedLines);
        return;
      }
    }

    setSendInvalidDataError("");
  };

  const handleInputDiscountChange = (
    index: number,
    key: string,
    value: string
  ) => {
    const verificator = Number(value);
    const updatedLines = [...declarationsLines];
    updatedLines[index][key] = value; // Actualiza el valor del input en el estado local
    let calculateAmountDeclare =
      updatedLines[index]["amount_to_declared"] - updatedLines[index][key];
    if (calculateAmountDeclare >= 0) {
      updatedLines[index]["amount_declared"] =
        updatedLines[index]["amount_to_declared"] - updatedLines[index][key];
    } else {
      updatedLines[index]["amount_declared"] = 0;
    }

    setDeclarationsLines(updatedLines); // Actualiza el estado con la nueva lista
    if (value != "0") {
      if (!verificator) {
        setSendInvalidDataError("Verifique los datos.");
        const updatedLines = [...declarationsLines];
        updatedLines[index][key] = ""; // Actualiza el valor del input en el estado local
        setDeclarationsLines(updatedLines);
        return;
      }
    }

    setSendInvalidDataError("");
  };

  // Si el valor de record cambia, también actualizar las líneas declaradas
  useEffect(() => {
    if (record?.declarations_lines) {
      setDeclarationsLines(record.declarations_lines);
    }
  }, [record]);

  function saveToLocalStorage(key: any, value: any) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }

  function getFromLocalStorage(key: any) {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : null;
    } catch (error) {
      console.error("Error getting from localStorage:", error);
      return null;
    }
  }
  useEffect(() => {

    if (session) {
      // taxpayer_session: session.user.taxpayer_session,
      // setTaxpayerSession(session.user.taxpayer_session);

      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        if (!record) {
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

          fetchTaxpayer();
          columns_declarations.splice(2, columns_declarations.length);

          const fetchDeclared = async () => {
            const storedRecord = getFromLocalStorage(`declarationRecord`);

            if (storedRecord) {
              let record_id = null;
              if (state.value === null) {
                record_id = null;
              } else if (!state.value) {
                record_id = null;
              } else {
                record_id = state.value.id;
              }
              if (record_id === null) {
                const data = {
                  declaration_id: storedRecord,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/record/declaration/declared`,
                  { token }
                );

                // Si hay retencion, debe mostrarse el codigo
                if (result.declaration?.visual_retention == "True" || result.declaration?.visual_retention == "true") {
                  setShowRetention(true);
                }

                if (result) {
                  if (
                    result.declaration.IrConfigParaValuesBoolean == "True" &&
                    result.declaration.type_patent == "Industrial"
                  ) {
                    columns_declarations.push({
                      label: "Monto a Declarar",
                      key: "amount_to_declared",
                    });
                    columns_declarations.push({
                      label: "Monto Deducible",
                      key: "amount_discount",
                    });
                  }
                  columns_declarations.push({
                    label: "Monto Declarado",
                    key: "amount_declared",
                  });
                  setRecord(result.declaration);
                  const reqRes = await fetchData(`${url}/website/declaration/consult/requierement`, { token });
                  if (reqRes.status) {
                    // Se setean en el state de requirements
                    setRequirementsData([]);
                    setRequirements(reqRes.requirements)
                  } else {
                    setRequirementsData([]);
                    setRequirements([]);
                  }
                }
              } else if (storedRecord !== record_id) {
                const data = {
                  declaration_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/record/declaration/declared`,
                  { token }
                );

                // Si hay retencion, debe mostrarse el codigo
                if (result.declaration?.visual_retention == "True" || result.declaration?.visual_retention == "true") {
                  setShowRetention(true);
                }

                if (result) {
                  if (
                    result.declaration.IrConfigParaValuesBoolean == "True" &&
                    result.declaration.type_patent == "Industrial"
                  ) {
                    columns_declarations.push({
                      label: "Monto a Declarar",
                      key: "amount_to_declared",
                    });
                    columns_declarations.push({
                      label: "Monto Deducible",
                      key: "amount_discount",
                    });
                  }
                  columns_declarations.push({
                    label: "Monto Declarado",
                    key: "amount_declared",
                  });
                  // console.log("Imprimiendo el record")
                  // console.log(result.declaration)
                  setRecord(result.declaration);
                  saveToLocalStorage(`declarationRecord`, record_id);
                  const reqRes = await fetchData(`${url}/website/declaration/consult/requierement`, { token });
                  if (reqRes.status) {
                    // Se setean en el state de requirements
                    setRequirementsData([]);
                    setRequirements(reqRes.requirements)
                  } else {
                    setRequirementsData([]);
                    setRequirements([]);
                  }
                }
              } else {
                const data = {
                  declaration_id: record_id,
                };
                const token = jwt.sign(data, `${secretKey}`);
                const result = await fetchData(
                  `${url}/website/record/declaration/declared`,
                  { token }
                );

                // Si hay retencion, debe mostrarse el codigo
                if (result.declaration?.visual_retention == "True" || result.declaration?.visual_retention == "true") {
                  setShowRetention(true);
                }

                if (result) {
                  if (
                    result.declaration.IrConfigParaValuesBoolean == "True" &&
                    result.declaration.type_patent == "Industrial"
                  ) {
                    columns_declarations.push({
                      label: "Monto a Declarar",
                      key: "amount_to_declared",
                    });
                    columns_declarations.push({
                      label: "Monto Deducible",
                      key: "amount_discount",
                    });
                  }
                  columns_declarations.push({
                    label: "Monto Declarado",
                    key: "amount_declared",
                  });
                  setRecord(result.declaration);
                  saveToLocalStorage(`declarationRecord`, record_id);
                  const reqRes = await fetchData(`${url}/website/declaration/consult/requierement`, { token });
                  if (reqRes.status) {
                    // Se setean en el state de requirements
                    setRequirementsData([]);
                    setRequirements(reqRes.requirements)
                  } else {
                    setRequirementsData([]);
                    setRequirements([]);
                  }
                }
              }
            } else {
              const data = {
                declaration_id: getId(),
              };
              const token = jwt.sign(data, `${secretKey}`);
              const result = await fetchData(
                `${url}/website/record/declaration/declared`,
                { token }
              );

              // Si hay retencion, debe mostrarse el codigo
              if (result.declaration?.visual_retention == "True" || result.declaration?.visual_retention == "true") {
                setShowRetention(true);
              }

              if (result) {
                if (
                  result.declaration.IrConfigParaValuesBoolean == "True" &&
                  result.declaration.type_patent == "Industrial"
                ) {
                  columns_declarations.push({
                    label: "Monto a Declarar",
                    key: "amount_to_declared",
                  });
                  columns_declarations.push({
                    label: "Monto Deducible",
                    key: "amount_discount",
                  });
                }
                columns_declarations.push({
                  label: "Monto Declarado",
                  key: "amount_declared",
                });
                setRecord(result.declaration);
                saveToLocalStorage(`declarationRecord`, getId());
                const reqRes = await fetchData(`${url}/website/declaration/consult/requierement`, { token });
                if (reqRes.status) {
                  // Se setean en el state de requirements
                  setRequirementsData([]);
                  setRequirements(reqRes.requirements)
                } else {
                  setRequirementsData([]);
                  setRequirements([]);
                }
              }

            }
            // columns_declarations.push({label: "Código", key: "line_ea_code",});
          };
          fetchDeclared();
        }
      }
    }
  }, [session, router, record, secretKey, url, getId, state.value]);

  // useEffect(() => {
  //   // Limpia los requisitos
  //   setRequirements([]);
  //   setRequirementsData([]);
  //   // AbortController para abortar las peticiones que lleguen e intenten montar otra vez los requisitos
  //   const controller = new AbortController();

  //   const fetchRequirements = async () => {
  //     try {
  //       // Se obtiene el ID de la delcaracion desde el localStorage
  //       const declaration_id = getFromLocalStorage(`declarationRecord`);
  //       const reqData = {
  //         declaration_id: declaration_id
  //       };
  //       // Se firma la informacion y se envia
  //       const reqToken = jwt.sign(reqData, `${secretKey}`);
  //       const reqRes = await fetchData(`${url}/website/declaration/consult/requierement`, { token: reqToken });
  //       if (reqRes.status) {
  //         // Se setean en el state de requirements
  //         setRequirements(reqRes.requirements)
  //       } else {
  //         setRequirements([]);
  //       }
  //     } catch (e: any) {
  //       if (e.name !== "AbortError") throw e;
  //     }
  //   };

  //   fetchRequirements();

  //   // Impide de que queden peticiones sueltas esperando setear y renderizarse
  //   return () => controller.abort();

  // }, [record])


  useEffect(() => {
    if (requirements && requirements.length > 0) {
      // console.log("Requirements changed:", requirements);
      
      const initialData = requirements.map((req) => ({
        requirement_id: req.record.id,
        code_req: "",
        expedition_date: "",
        expiration_date: "",
        requeriment_obligatory: "",
        has_no_requeriment: false,
        photo: {}
      }));
      // console.log("Initial Requirements Data:", initialData);
      
      setRequirementsData(initialData);
    } else {
      // Opcional: si requirements es null/undefined o vacío, resetea el estado
      setRequirementsData([]);
    }

    // Generalmente, NO necesitas limpiar el estado al desmontar
    // Así que puedes omitir el return
  }, [requirements]);

  /*
    Actualiza los datos de un requerimiento especifico en la declaracion
  */
  const updateRequirement = (id: number, field: string, value: any) => {
    setRequirementsData((prev: any) =>
      prev.map((req: any) => {
        if (req.requirement_id !== id) return req;

        // Si se activa "No tengo este requisito", se debe limpiar el objeto 
        if (field === 'has_no_requeriment' && value === true) {
          const original = requirements.find((r) => r.record.id === id);
          let data = {
            requirement_id: id,
            photo: {},
            requeriment_obligatory: original.config.need_requeriment_obligatory,
            has_no_requeriment: value,
            code_req: "",
            expedition_date: "",
            expiration_date: "",
          }
          if (original.config.need_number_req) data.code_req = "";
          if (original.config.need_expedition_date == true) data.expedition_date = "";
          if (original.config.need_expiration_date == true) data.expiration_date = "";
          return data;
        }

        // Actualización normal de cualquier otro campo
        return { ...req, [field]: value };
      })
    );
  };

  function getModalDeclarations() {
    setShowModalDeclarations(true);
  }

  function validate_requirements() {
    let errors: any = [];

    requirementsData.forEach((req: any) => {

      // Se verifica que el requisito entrante lo tenga el usuario
      if (req.has_no_requeriment == false) {
        const configuration = requirements.find(conf => req.requirement_id == conf.record.id);
        if ((req?.expedition_date.trim() == "" || req?.expedition_date == undefined) && configuration.config.need_expedition_date == true) {
          errors.push(`Requisito ${configuration.config.need_name}: La fecha de expedicion es necesaria`);
        }

        if ((req?.expiration_date?.trim() == "" || req?.expiration_date == undefined) && configuration.config.need_expiration_date == true) {
          errors.push(`Requisito ${configuration.config.need_name}: La fecha de expiracion es necesaria`);
        }

        if ((req?.code_req?.trim() == "" || req?.code_req.trim() == undefined) && configuration.config.need_number_req) {
          errors.push(`Requisito ${configuration.config.need_name}: El codigo del requisito es necesario`);
        }

        if (!req?.photo?.photo) {
          errors.push(`Requisito ${configuration.config.need_name}: El adjunto del requisito es necesario`);
        }
      }
    });

    // Unirmos todos los mensajes en el array
    return errors;
  }

  const calculateDeclarations = async () => {

    // Validar si esta activo el parametro de la retención
    if ((record && record.visual_retention == "True") && showRetention == true) {

      // Validar Imagen de la retencion
      if (Object.values(retentionData).includes(null)) {
        setSendInvalidDataError("Por favor, ingrese todos los campos solicitados en la retención");
      }
    }

    // Verifica si hay requisitos y si los hay validarlos
    if (requirementsData.length > 0) {
      // console.log(requirementsData)
      let isValid = await validate_requirements();

      if (isValid.length > 0) {
        setSendInvalidDataError("Debe llenar todos los campos de los requisitos");
        return
      }
    }

    setSendInvalidDataError("")

    if (isActiveRetention) {
      if (retentionData.retention_amount == null) {
        setSendInvalidDataError("Por favor, ingrese todos los campos solicitados en la retención");
        return false;
      }
      if (retentionData.file == null) {
        setSendInvalidDataError("Por favor, ingrese todos los campos solicitados en la retención");
        return false;
      }
    }
    setSendInvalidDataError("")
    setMesssageDeclarationPriorityError("")

    const data = {
      declaration_id: record?.id,
      period: record?.time_declaration,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const result_validate = await fetchData(
      `${url}/website/validate/declaration/activiti`,
      { token }
    );

    if (result_validate.status) {
      setSendInvalidDataError(result_validate.message);
      if (result_validate.messsage_declaration_priority != "") {
        setMesssageDeclarationPriorityError(result_validate.messsage_declaration_priority);
      } 
      return;
    }
    if (result_validate.messsage_declaration_priority != "") {
      setMesssageDeclarationPriorityError(result_validate.messsage_declaration_priority);
      return;
    } 

    let validate_data = true;
    record?.declarations_lines.map((line) => {
      if (line.amount_to_declared) {
        // Verificamos si 'amount_to_declared' existe
        if (Number(line.amount_to_declared) < Number(line.amount_discount)) {
          validate_data = false; // Si no es menor, marcamos 'validate_data' como falso
          setSendInvalidDataError(
            "Estimado contribuyente, el monto del deducible no puede ser mayor al monto a declarar."
          );
        }
      }
    });
    record?.declarations_lines.map((line) => {
      if (
        record.IrConfigParaValuesBoolean.toString() == "True" &&
        record?.type_patent == "Industrial"
      ) {
        if (!line.amount_to_declared) {
          validate_data = false; // Si no es menor, marcamos 'validate_data' como falso
          setSendInvalidDataError(
            "Estimado contribuyente, Verifique los datos."
          );
        }
        if (!line.amount_discount) {
          validate_data = false; // Si no es menor, marcamos 'validate_data' como falso
          setSendInvalidDataError(
            "Estimado contribuyente, Verifique los datos."
          );
        }
      } else {
        if (!line.amount_declared) {
          // Verificamos si 'amount_to_declared' existe
          validate_data = false; // Si no es menor, marcamos 'validate_data' como falso
          setSendInvalidDataError(
            "Estimado contribuyente, Verifique los datos."
          );
        }
      }
    });

    if (validate_data) {
      const data: any = {
        lines: record?.declarations_lines,
      };

      // Verificar que haya datos de retención
      if (retentionData?.retention_amount) {
        let value = retentionData.retention_amount as string;

        // Eliminar separadores de miles (puntos) y convertir coma a punto
        let clean = value.replace(/\./g, '').replace(',', '.');

        let amount = parseFloat(clean);
        if (isNaN(amount)) amount = 0;

        // Guardar como número o string según necesites
        data.retention_amount = parseFloat(amount.toFixed(2)); // número
        retentionData.retention_amount = parseFloat(amount.toFixed(2));
        // o
        // data.retention_amount = amount.toFixed(2); // string "1000.50"
      }

      const token = jwt.sign(data, `${secretKey}`);
      const result = await fetchData(
        `${url}/website/calculation/declarations/undeclared`,
        { token }
      );

      if (result) {
        // Verificar se 
        if (!result.verification_ret_amount) {
          setRecordDataCalculate(result.data);
          setRecordDataTotals(result.totals);
          getModalDeclarations();
          return
        }
        setSendInvalidDataError(`Estimado contribuyente, el Monto de retencion no puede ser Mayor al Tributo devengado: ${result.totals[0].total_bs_amount_devengado} Bs`)

      }
    }
  };

  function fileToBase64(file: any) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        let strFile = reader.result as any
        const base64String = strFile.split(',')[1];
        resolve({
          filename: file.name,
          data: base64String
        });
      };

      reader.onerror = (error) => {
        reject(error);
      };

      reader.readAsDataURL(file);
    });
  }

  async function handleChangeImageChecker(e: any) {
    // Tamaño máximo permitido por imagenes
    const MAX_SIZE = 2 * 1024 * 1024;  // 2MB

    // ------ Validar tamaño del archivo ------
    if (inputRetentionCheckerRef.current && inputRetentionCheckerRef.current.files && inputRetentionCheckerRef.current.files[0].size > MAX_SIZE) {
      inputRetentionCheckerRef.current.value = ''; // Se limpia la referencia del DOM del input lo cual limpia el valor agregado
      setSendInvalidDataError("El archivo supera le tamaño permitido de 2MB");
      return;
    }

    // Convertir el archivo en base64
    let fileProcesed = await fileToBase64(inputRetentionCheckerRef.current.files[0]);

    // Setear el archivo de retención
    /*setFileRetentionChecker(fileProcesed);*/
    // Actualizamos el valor de el file
    setRetentionData((prev: any) => ({ ...prev, ["file"]: fileProcesed }))
  }



  function parseLocalizedNumber(input: string): number {
    input = input.trim();
    if (input === '' || input === '.' || input === ',') return 0;

    // Detectar si la coma es el separador decimal (estilo europeo)
    const hasCommaAsDecimal =
      (input.includes(',') && !input.includes('.')) ||
      (input.includes(',') && input.lastIndexOf(',') > input.lastIndexOf('.'));

    let clean: string;

    if (hasCommaAsDecimal) {
      // Formato: 1.234,56 → quitamos puntos (miles), reemplazamos coma por punto
      clean = input.replace(/\./g, '').replace(',', '.');
    } else {
      // Formato: 1,234.56 → quitamos comas (miles)
      clean = input.replace(/,/g, '');
    }

    const num = parseFloat(clean);
    return isNaN(num) ? 0 : num;
  }

  function handleValueFormatTwoDecimals(e: any) {
    let value = e.target.value;

    // Permitir solo números, punto y coma
    value = value.replace(/[^0-9.,]/g, '');

    // Detectar si el usuario está usando coma como separador decimal
    const lastComma = value.lastIndexOf(',');
    const lastDot = value.lastIndexOf('.');

    // Si hay coma y punto, decidimos cuál es el separador decimal por posición
    if (lastComma > -1 && lastDot > -1) {
      if (lastComma > lastDot) {
        // Coma es decimal → eliminar puntos (son miles)
        value = value.replace(/\./g, '');
      } else {
        // Punto es decimal → eliminar comas (son miles)
        value = value.replace(/,/g, '');
      }
    } else if (lastComma > -1) {
      // Solo hay coma → asumimos que es decimal, permitimos puntos como miles pero los quitaremos al final
      // Por ahora, dejamos que escriba, pero al guardar limpiaremos
    } else if (lastDot > -1) {
      // Solo hay punto → asumimos que es decimal, quitamos comas si las hay
      value = value.replace(/,/g, '');
    }

    // Ahora, aseguramos que solo haya un separador decimal (el último si hay dos)
    let parts = value.split(/[.,]/);
    if (parts.length > 2) {
      // Reconstruir: parte entera + último fragmento como decimal
      const integer = parts.slice(0, -1).join('');
      const decimal = parts[parts.length - 1];
      value = integer + '.' + decimal;
    } else if (parts.length === 2) {
      // Un solo separador → normalizar a punto
      value = parts[0] + '.' + parts[1];
    }

    // Limitar decimales a 2 dígitos
    const finalParts = value.split('.');
    if (finalParts[1] && finalParts[1].length > 2) {
      value = finalParts[0] + '.' + finalParts[1].slice(0, 2);
    }

    // Guardar valor limpio (con punto decimal, sin miles) como string
    setRetentionData((prev: any) => ({ ...prev, retention_amount: value }));
  }

  function handleOnBlur(e: any) {
    let value = e.target.value.trim();

    // Parsear el valor según formato que el usuario haya usado
    let numericValue = parseLocalizedNumber(value);

    // Formatear a 2 decimales
    let fixed = numericValue.toFixed(2); // "1234.56"

    // Separar parte entera y decimal
    let [integerPart, decimalPart] = fixed.split('.');

    // Formatear miles con punto
    integerPart = new Intl.NumberFormat('de-DE', {
      minimumIntegerDigits: 1,
      useGrouping: true
    }).format(parseInt(integerPart));

    // Unir con coma como separador decimal
    let formatted = `${integerPart},${decimalPart}`;

    // Guardar como string formateado
    setRetentionData((prev: any) => ({ ...prev, retention_amount: formatted }));

    // Mostrar en el input
    e.target.value = formatted;
  }

  if (session && session.user.profile === "true") {
    return <ValidateDeclaration />;
  }
  if (!record) {
    return <LoadingOverlay />;
  }
  if (!taxpayerSession) {
    return <LoadingOverlay />;
  }

  return (
    <>
      <form>
        {isLoading && <Carga />}
        <NameTaxpayer data={taxpayerSession} />

        <div className=" flex flex-col   items-center justify-center">
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-4 sm:mt-10 md:mt-10 mb-20 ">
                <div className="bg-gray-100 container shadow-lg rounded-lg p-2 m-2 w-[21rem] sm:w-[80rem] md:w-[80rem]">
                  <div className="  flex  border-b-2 mt-1 sm:mt-10 md:mt-10 mb items-center mx-2 sm:mx-2 md:mx-20">
                    <a href="/page/declarations/notDeclarations">
                      <div className="  icono-grande">
                        <FontAwesomeIcon
                          icon={faArrowLeftLong}
                          fontSize={30}
                          className="text-blue-900 cursor-pointer"
                        />
                      </div>
                    </a>
                    <div className="mx-2 flex justify-center  text-2xl text-slate-500 font-montserrat">
                      <b>Declaración</b>
                    </div>
                  </div>
                  <div className="items-center flex sm:mx-28 md:mx-28 mx-2 justify-center   my-2  sm:text-2xl md:text-2xl text-lg text-slate-600 font-montserrat ">
                    Datos Generales
                  </div>
                  <div className="border-b-2 mb-2"></div>
                  <div className="sm:mx-5 md:mx-10 mx-2">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Código Declaración
                        </label>
                      </div>
                      <div className="w-2/3 text-sm sm:text-sm md:text-base ">
                        <b>{record?.code}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Contribuyente
                        </label>
                      </div>
                      <div className="w-2/3 text-sm sm:text-sm md:text-base">
                        <b>{record?.taxpayer_name}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          RIF
                        </label>
                      </div>
                      <div className="w-2/3 text-sm sm:text-sm md:text-base">
                        <b>{record?.rif}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Código de Licencia
                        </label>
                      </div>
                      <div className="w-2/3 text-sm sm:text-sm md:text-base">
                        <b>{record?.patent_code}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Período
                        </label>
                      </div>
                      <div className="w-2/3 text-sm sm:text-sm md:text-base">
                        <b>{record?.time_declaration}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Monto ingreso bruto declarado
                        </label>
                      </div>
                      <div className="w-2/3 text-sm sm:text-sm md:text-base">
                        <b>{record?.total_amount}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Monto tributo devengado
                        </label>
                      </div>
                      <div className="w-2/3 text-sm sm:text-sm md:text-base">
                        <b>{record?.bs_amount}</b>
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-sm font-montserrat">
                          Monto en UCD
                        </label>
                      </div>
                      <div className="w-2/3 text-sm sm:text-sm md:text-base">
                        <b>{record?.ptr_amount}</b>
                      </div>
                    </div>
                    {
                      showRetention && (
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 text-sm font-montserrat">
                              ¿Poseé comprobante de retención?
                            </label>
                          </div>
                          <div className="w-2/3 flex items-center" id="contenedor-s">
                            <label className="inline-flex items-center cursor-pointer">
                              <input type="checkbox"
                                onChange={() => {
                                  setRetentionData((prev: any) => ({
                                    retention_amount: null,
                                    file: null
                                  }))
                                  setIsActiveRetention(!isActiveRetention)
                                }}
                                checked={isActiveRetention}
                                className="sr-only peer"
                              />
                              <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:w-5 after:h-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-900  dark:peer-checked:bg-blue-900"></div>
                            </label>
                          </div>
                        </div>
                      )
                    }
                    {/* Seccion de la retención */}
                    {

                      isActiveRetention && (
                        <>
                          <div className="flex items-center mb-5">
                            <div className="w-1/3 text-left pr-5">
                              <label className="text-blue-900 text-sm font-montserrat">
                                Imagen del comprobante de retención
                              </label>
                            </div>
                            <div className="w-2/3 text-sm sm:text-sm md:text-base">
                              <input
                                type="file"
                                ref={inputRetentionCheckerRef}
                                onChange={handleChangeImageChecker}
                              />
                            </div>
                          </div>
                          <div className="flex items-center mb-5">
                            <div className="w-1/3 text-left pr-5">
                              <label className="text-blue-900 text-sm font-montserrat">
                                Monto de la retención
                              </label>
                            </div>
                            <div className="w-full">
                              <input
                                className="py-1 px-4 border rounded-md text-black w-full"
                                type="text"
                                onBlur={handleOnBlur}
                                onChange={handleValueFormatTwoDecimals}
                              />
                            </div>
                          </div>
                        </>
                      )
                    }
                    {/* <div className="w-2/3 text-sm">
                        <b>{record?.type_patent}</b>
                      </div>
                      <div className="w-2/3 text-sm">
                        <b>{record?.IrConfigParaValuesBoolean}</b>
                      </div> */}

                    <div>

                      {requirementsData.length > 0 && (
                        <>
                          <div className="border-y-2 mb-2">
                            <p className="text-center text-2xl-lg mt-4 font-bold mb-2">Requisitos</p>
                          </div>
                          {
                            requirementsData.map((req: any, index: number) => (
                              <RequisitoItem
                                key={req.requirement_id}
                                requisito={requirements[index]}
                                data={req}
                                onChange={(field, value) => updateRequirement(req.requirement_id, field, value)}
                              />
                            ))
                          }
                        </>
                      )}
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left rtl:text-center text-white-fff rounded-md dark:text-white-fff">
                        <thead className="text-sm text-white-fff bg-slate-500">
                          <tr>
                            {columns_declarations.map((column) => (
                              <th
                                key={column.key}
                                className="border-b border-gray-300 px-4 py-2"
                              >
                                {column.label}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {declarationsLines && declarationsLines.length > 0 ? (
                            declarationsLines.map((item, index) => (
                              <tr
                                key={index}
                                className="bg-white border-b dark:bg-white hover:bg-gray-50 dark:hover:bg-gray-300 cursor-pointer"
                              >
                                {/* {columns_declarations.map((column) => (
                                      <td key={column.key} className="px-6 py-4 font-medium text-white dark:text-slate-500">
                                        {column.key === "amount_declared" || column.key === "amount_to_declared" || column.key === "amount_discount"? (
                                          <input
                                            type="string"
                                            value={item[column.key]}
                                            onChange={(e) => handleInputChange(index, column.key, e.target.value)}
                                            className="py-1 border rounded-md text-black"
                                          />
                                        ) : (
                                          item[column.key]
                                        )}
                                      </td>
                                    ))} */}
                                {columns_declarations.some(
                                  (col) => col.key === "amount_to_declared"
                                )
                                  ? // Aquí se realiza la validación si existe la key "specific_key"
                                  columns_declarations.map((column) => (
                                    <td
                                      key={column.key}
                                      className="px-2 py-4 font-medium text-slate-500 dark:text-slate-500"
                                    >
                                      {column.key === "amount_declared" ||
                                        column.key === "amount_to_declared" ||
                                        column.key === "amount_discount" ? (
                                        column.key === "amount_declared" ? (
                                          <input
                                            type="text"
                                            value={item[column.key]}
                                            // onChange={(e) => handleInputChange(index, column.key, e.target.value)}
                                            className="py-1 border rounded-md text-black bg-gray-300"
                                            disabled={true}
                                          />
                                        ) : column.key ===
                                          "amount_discount" ? (
                                          <input
                                            type="text"
                                            value={item[column.key]}
                                            onChange={(e) =>
                                              handleInputDiscountChange(
                                                index,
                                                column.key,
                                                e.target.value
                                              )
                                            }
                                            className="py-1 border rounded-md text-black"
                                          />
                                        ) : (
                                          <input
                                            type="text"
                                            value={item[column.key]}
                                            onChange={(e) =>
                                              handleInputToDeclaredChange(
                                                index,
                                                column.key,
                                                e.target.value
                                              )
                                            }
                                            className="py-1 border rounded-md text-black"
                                          />
                                        )
                                      ) : (
                                        // <input
                                        //   type="text"
                                        //   value={item[column.key]}
                                        //   onChange={(e) => handleInputChange(index, column.key, e.target.value)}
                                        //   className="py-1 border rounded-md text-black"
                                        // />
                                        item[column.key]
                                      )}
                                    </td>
                                  ))
                                  : columns_declarations.map((column) => (
                                    <td
                                      key={column.key}
                                      className="px-6 py-4 font-medium text-slate-500 dark:text-slate-500"
                                    >
                                      {column.key === "amount_declared" ? (
                                        <input
                                          type="text"
                                          value={item[column.key]}
                                          onChange={(e) =>
                                            handleInputChange(
                                              index,
                                              column.key,
                                              e.target.value
                                            )
                                          }
                                          className="py-1 border rounded-md text-black"
                                          // Opcional: agregar placeholder para guiar al usuario
                                          placeholder="0,00"
                                        />
                                      ) : (
                                        item[column.key]
                                      )}
                                    </td>
                                  ))}
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={columns_declarations.length}
                                className="text-center text-slate-500 text-2xl py-4"
                              >
                                No hay datos disponibles
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                    {sendInvalidDataError && (
                      <p className="text-red-600  flex justify-center text-center  mt-4">
                        {sendInvalidDataError}
                      </p>
                    )}
                    {messsageDeclarationPriorityError && (
                      <p className="text-red-600  flex justify-center text-center  mt-4">
                        {messsageDeclarationPriorityError}
                      </p>
                    )}
                    <div className=" mt-5 flex justify-center items-center">
                      <button
                        type="button"
                        className="bg-red-500 md:text-xl sm:text-sm text-xs text-white font-bold py-2 px-4 rounded-3xl ml-0"
                        onClick={calculateDeclarations}
                      >
                        Enviar
                      </button>

                      <ModalDeclarations
                        isVisible={showModalDeclarations}
                        onClose={() => setShowModalDeclarations(false)}
                        data={{
                          recordDataCalculate: recordDataCalculate,
                          recordDataTotals: recordDataTotals,
                          retentionData: retentionData,
                          requirementsData: requirementsData
                        }}
                      // totals={recordDataTotals}
                      // onAddAssoc={handleAddAssoc}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
      <Footer />
    </>
  );
}
