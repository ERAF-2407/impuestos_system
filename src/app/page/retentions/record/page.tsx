"use client";
import fetchData from "@/app/components/FetchData";
import { useState, useEffect, useContext, useCallback, FormEvent } from "react";
import LoadingOverlay from "@/app/components/Loader";
import {
  faArrowLeftLong,
  faEllipsis,
  faFilePdf,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import jwt from "jsonwebtoken";
import Carga from "@/app/components/Carga";
import { GlobalContext } from "@/app/context/GlobalContext";
import FooterEn from "@/app/components/Footer/FooterEn";
import NameTaxpayer from "@/app/components/NameTaxpayer";
import EnterPaymentModal from "@/app/components/Modal/EnterPaymentModal";
import { useDocumentTitle } from "@/app/hooks/useDocumentTitle";
import CreateTaxpayerModal from "@/app/components/Modal/ModalCreateTaxpayerRetention";
import SelectTaxpayerModal from "@/app/components/Modal/ModalSelectTaxpayerRetention";
import Modal from "@/app/components/Modal/Modal";
import ValidateRetentions from "@/app/components/ValidateRetentions";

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
interface Retention {
  invoices: any;
  id: number;
  names: string;
  period: string;
  payment_date: string;
  bank_account: string;
  reference: string;
  amountTotal: number;
  taxpayerRetentionCount: number;
  state: string;
  records?: Record[]; // Added property to fix the error
}

interface Record {
  id?: number; // Optional property for record ID
  taxpayer_id?: string | number; // Optional property for taxpayer ID
  rif: string;
  name: string;
  invoice_number: string;
  amount: string;
  state?: string; // Optional property for state
  marked?: boolean; // Optional property to indicate marked records
  [key: string]: string | boolean | number | undefined;
}

interface Invoice {
  id: number; // Optional property for record ID
  number: number; // Optional property for taxpayer ID
  date_invoice: number;
  date_due: number;
  amount_total: number;
  amount: number;
  [key: string]: string | boolean | number | undefined;
}

const states = {
  draft: "Borrador",
  canceled: "Cancelado",
  published: "Publicado",
  rejected: "Rechazado",
  conciled: "Conciliado",
  without_retention: "Sin retenciones",
};

export default function RetentionsRecord() {
  useDocumentTitle("Registro De Retenciones");
  const [clearTable, setClearTable] = useState(false);
  const { id } = useParams();
  const { data: session, status } = useSession() as {
    data: UserSession;
    status: string;
  };
  const [taxpayer, setTaxpayer] = useState<ITaxpayer | null>(null);
  const [createdRifs, setCreatedRifs] = useState<
    { rif: string; name: string; taxpayer_id: number }[]
  >([]);
  const [showEdit, setShowEdit] = useState(false);
  const [tableError, setTableError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [records, setRecords] = useState<Record[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [recordsLen, setRecordsLen] = useState<Record[]>([]);
  const [retention, setRetention] = useState<Retention | null>(null);
  const [newRecord, setNewRecord] = useState<Record>({
    rif: "",
    name: "",
    invoice_number: "",
    amount: "",
  });
  const [openCreate, setOpenCreate] = useState(false);
  const [openSelect, setOpenSelect] = useState(false);
  const [rifToCreate, setRifToCreate] = useState("");
  const [rifCreateError, setRifCreateError] = useState("");
  const [multiOptions, setMultiOptions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [showTotal, setShowTotal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPayModal, setPayModal] = useState(false);
  const [dataPaymen, setDataPayment] = useState<any>([]);
  const [newError, setNewError] = useState("");

  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
  const router = useRouter();
  const { state, dispatch } = useContext(GlobalContext);
  const [taxpayerSession, setTaxpayerSession] = useState<ITaxpayer | null>(
    null
  );

  // --- Línea 127 ---
  const saveToLocalStorage = useCallback((key: any, value: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }, []);

  // --- Línea 135 ---
  const getFromLocalStorage = useCallback((key: any) => {
    try {
      const storedValue = localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : null;
    } catch (error) {
      console.error("Error getting from localStorage:", error);
      return null;
    }
  }, []);

  // --- Línea 145 ---
  const getId = useCallback(() => {
    if (state.value === null) {
      router.push("/page/retentions");
      return undefined;
    } else if (!state.value) {
      router.push("/page/retentions");
      return undefined;
    } else {
      return state.value.id;
    }
  }, [state.value, router]);

  // Función para cargar los datos iniciales
  // const loadInitialData = useCallback(async () => {
  //   if (!session) return;

  //   try {
  //     setIsLoading(true);

  //     const data = {
  //       taxpayer_id: session.user.taxpayer_id,
  //       taxpayer_session: session.user.taxpayer_session,
  //       id: getFromLocalStorage(`retentionId`),
  //     };
  //     const token = jwt.sign(data, `${secretKey}`);

  //     // Cargar datos del contribuyente
  //     const taxpayerResult = await fetchData(`${url}/website/profile`, {
  //       token,
  //     });
  //     if (taxpayerResult) {
  //       setTaxpayerSession(taxpayerResult.taxpayer_session);
  //       setTaxpayer(taxpayerResult.taxpayer);
  //       fetchRetention();
  //     }

  //     // Cargar lista de retenciones
  //     console.log(taxpayerResult);

  //     if (taxpayerResult?.taxpayer.id) {
  //       console.log(taxpayerResult.data, "Retentions Data");

  //       // Si hay retenciones, cargar los registros específicos para la retención actual
  //       const retentionId = taxpayerResult.taxpayer.id;
  //       const recordsResult = await fetchData(
  //         `${url}/website/retentions/record`,
  //         {
  //           token,
  //           retentionId,
  //         }
  //       );
  //       console.log("Records Result:", recordsResult);
  //       console.log("Records Result:", recordsResult);
  //       console.log("Records Result:", recordsResult);
  //       console.log("Records Result:", recordsResult);
  //       console.log("Records Result:", recordsResult);

  //       if (recordsResult?.status && recordsResult.data?.length > 0) {
  //         setRecords(recordsResult.data);
  //         setRetentions(taxpayerResult.data);

  //         setShowTotal(true); // Mostrar el total si hay registros
  //       }
  //     }
  //   } catch (error) {
  //     console.error("Error loading data:", error);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // }, [secretKey, url, session]);

  const fetchRetention = useCallback(async () => {
    setIsLoading(true);

    const data = {
      taxpayer_id: session.user.taxpayer_id,
      taxpayer_session: session.user.taxpayer_session,
    };
    const token = jwt.sign(data, `${secretKey}`);

    // Cargar datos del contribuyente
    const taxpayerResult = await fetchData(`${url}/website/profile`, {
      token,
    });
    if (taxpayerResult) {
      setTaxpayerSession(taxpayerResult.taxpayer_session);
      setTaxpayer(taxpayerResult.taxpayer);
    }

    const storedRecord = getFromLocalStorage(`retentionId`);

    if (storedRecord) {
      let record_id = null;
      if (!state.value) {
        record_id = null;
      } else {
        record_id = state.value.id;
      }

      if (record_id === null) {
        console.log(storedRecord);
        const data = {
          id: storedRecord,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/retentions/record`, {
          token,
        });
        if (result) {
          setRetention(result.data);
          setRecords(result.data.records || []);
          setInvoices(result.data.invoces || []);
          setRecordsLen(result.data.records || []);

          saveToLocalStorage(`retentionId`, storedRecord);
        }
      } else if (storedRecord !== record_id) {
        const data = {
          id: record_id,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/retentions/record`, {
          token,
        });
        if (result) {
          setRetention(result.data);
          setRecords(result.data.records || []);
          setInvoices(result.data.invoces || []);

          setRecordsLen(result.data.records || []);

          saveToLocalStorage(`retentionId`, record_id);
        }
      } else {
        const data = {
          id: record_id,
        };
        const token = jwt.sign(data, `${secretKey}`);
        const result = await fetchData(`${url}/website/retentions/record`, {
          token,
        });
        if (result) {
          setRetention(result.data);
          setRecords(result.data.records || []);
          setInvoices(result.data.invoces || []);

          setRecordsLen(result.data.records || []);

          saveToLocalStorage(`retentionId`, record_id);
        }
      }
    } else {
      const data = {
        id: getId(),
      };
      const token = jwt.sign(data, `${secretKey}`);
      const result = await fetchData(`${url}/website/retentions/record`, {
        token,
      });
      if (result) {
        setRetention(result.data);
        setRecords(result.data.records || []);
        setInvoices(result.data.invoces || []);
        setRecordsLen(result.data.records || []);

        saveToLocalStorage(`retentionId`, getId());
      }
    }
    const fetchDataPaymen = async () => {
      try {
        const url = process.env.NEXT_PUBLIC_URL_INSTANCE;

        const data = {
          id: getFromLocalStorage(`retentionId`),
        };
        const token = jwt.sign(data, `${secretKey}`);

        const response = await fetchData(
          `${url}/website/retentions/data_payment`,
          { token }
        );

        if (response.status) {
          // console.log(response);

          setDataPayment(response.data);
        } else {
          console.error("No se recibieron bancos válidos");
        }
      } catch (error) {
        console.error("Error al cargar bancos:", error);
      }
    };
    fetchDataPaymen();
    setIsLoading(false);
  }, [
    url,
    secretKey,
    session,
    state.value,
    getFromLocalStorage,
    saveToLocalStorage,
    getId,
    setTaxpayerSession,
    setTaxpayer,
    setRetention,
    setRecords,
    setInvoices,
    setIsLoading,
  ]);

  useEffect(() => {
    if (session) {
      if (session.user.taxpayer_id === "false") {
        router.push("/page/profile/create");
      } else {
        if (!retention) {
          fetchRetention();
        }
      }
    }
  }, [session, router, retention, fetchRetention]);

  // Agrega un nuevo registro vacío
  const handleAddClick = (): void => {
    setRecords([...records, { ...newRecord }]);
    setShowTotal(true);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ): void => {
    const { name, value } = e.target;
    const updatedRecords = [...records];

    // Cuando se borra el RIF, limpia toda la fila
    if (name === "rif" && value.trim() === "") {
      updatedRecords[index] = {
        rif: "",
        name: "",
        invoice_number: "",
        amount: "",
      };
    } else if (name === "amount") {
      let raw = value.replace(",", ".").replace(/[^0-9.]/g, "");

      const parts = raw.split(".");
      if (parts.length > 2) {
        raw = parts[0] + "." + parts[1];
      }

      const num = parseFloat(raw);

      if (!isNaN(num) && num >= 0) {
        updatedRecords[index][name] = formatNumberVE(num); // <--- CAMBIO AQUÍ
      } else {
        updatedRecords[index][name] = "";
      }
    } else {
      updatedRecords[index][name as keyof Record] = value;
    }

    setRecords(updatedRecords);
  };

  // Elimina un registro
  const handleRemoveRecord = (index: number): void => {
    const updatedRecords = records.filter((_, i) => i !== index);
    setRecords(updatedRecords);
    if (updatedRecords.length === 0) {
      setShowTotal(false);
    }
  };

  const handleCreateTaxpayer = (name: string, rif: string, id: number) => {
    const rifExistsInOtherRow = records.some(
      (record, i) => record.rif === rif && i !== currentIndex
    );

    if (rifExistsInOtherRow) {
      setRifCreateError("Este RIF ya está registrado en otra fila de la tabla");
      return;
    }

    const updatedRecords = [...records];
    if (currentIndex !== null && currentIndex >= 0) {
      updatedRecords[currentIndex] = {
        taxpayer_id: id,
        rif,
        name,
        invoice_number: "",
        amount: "",
      };
      setRecords(updatedRecords);
      setShowTotal(true);
    }
    setCreatedRifs((prev) => [...prev, { rif, name, taxpayer_id: id }]);
  };

  // const searchTaxpayer = async (rif: string, index: number) => {
  //   if (!rif) return;

  //   rif = rif.trim().toUpperCase();

  //   if (!/^[VEJ]\d{9,10}$/.test(rif)) {
  //     alert(
  //       "Formato de RIF inválido. Debe ser V000000000 o E0000000000 o J0000000000"
  //     );
  //     return;
  //   }

  //   const existingRecord = records.find(
  //     (record, i) => record.rif === rif && i !== index
  //   );
  //   if (existingRecord) {
  //     setRifCreateError("Este RIF ya está registrado en otra fila de la tabla");
  //     const updatedRecords = [...records];
  //     updatedRecords[index] = {
  //       rif: "",
  //       name: "",
  //       invoice_number: "",
  //       amount: "",
  //     };
  //     setRecords(updatedRecords);
  //     return;
  //   }
  //   setRifCreateError("");

  //   const rifCreado = createdRifs.find((item) => item.rif === rif);
  //   if (rifCreado) {
  //     const updated = [...records];
  //     updated[index] = {
  //       ...updated[index],
  //       rif: rif,
  //       name: rifCreado.name,
  //       amount: "",
  //     };
  //     setRecords(updated);
  //     return;
  //   }

  //   const data = {
  //     taxpayer_id: session.user.taxpayer_id,
  //     taxpayer_session: session.user.taxpayer_session,
  //     rif: rif,
  //   };

  //   const token = jwt.sign(data, `${secretKey}`);
  //   const response = await fetchData(
  //     `${url}/website/retentions/post/taxpayer_options`,
  //     { token }
  //   );

  //   if (!response) {
  //     console.error("Respuesta con error HTTP:", response.status);
  //     alert(`Error de red: ${response.status}`);
  //     return;
  //   }

  //   console.log("Respuesta de búsqueda de contribuyente:", response);

  //   if (response.name) {
  //     const updatedRecords = [...records];
  //     updatedRecords[index] = {
  //       ...updatedRecords[index],
  //       taxpayer_id: response.taxpayer_id || response.id || "",
  //       rif: rif,
  //       name: response.name,
  //       amount: response.amount || "",
  //     };
  //     setRecords(updatedRecords);
  //     return;
  //   }

  //   if (response.taxpayers && response.taxpayers.length > 1) {
  //     setMultiOptions(response.taxpayers);
  //     setCurrentIndex(index);
  //     setOpenSelect(true);
  //     return;
  //   }

  //   if (
  //     (!response.taxpayers || response.taxpayers.length === 0) &&
  //     !response.name
  //   ) {
  //     const creado = createdRifs.find((item) => item.rif === rif);
  //     if (creado) {
  //       const updated = [...records];
  //       updated[index] = {
  //         ...updated[index],
  //         rif: rif,
  //         name: creado.name,
  //         amount: "",
  //       };
  //       setRecords(updated);
  //       return;
  //     }

  //     setRifToCreate(rif);
  //     setCurrentIndex(index);
  //     setOpenCreate(true);
  //     return;
  //   }

  //   if (response.error) {
  //     alert(response.message || "Error al buscar el contribuyente");
  //     const updatedRecords = [...records];
  //     updatedRecords[index] = {
  //       ...updatedRecords[index],
  //       rif: rif,
  //       name: "",
  //       amount: "",
  //     };
  //     setRecords(updatedRecords);
  //   }
  // };

  const searchTaxpayer = async (rif: string, index: number) => {
    if (!rif) return;

    rif = rif.trim().toUpperCase();

    // Validación del RIF
    if (!/^V\d{9}$/.test(rif) && !/^[EJGC]\d{9,10}$/.test(rif)) {
      alert("Formato de RIF inválido. Debe ser V00000000 o E,G,C/J000000000");
      return;
    }

    // Evitar duplicados en otra fila
    const existingRecord = records.find(
      (rec, i) => rec.rif === rif && i !== index
    );
    if (existingRecord) {
      setRifCreateError("Este RIF ya está registrado en otra fila de la tabla");
      const updatedRecords = [...records];
      updatedRecords[index] = {
        rif: "",
        name: "",
        invoice_number: "",
        amount: "",
      };
      setRecords(updatedRecords);
      return;
    }
    setRifCreateError("");

    // Si ya fue creado manualmente
    const rifCreado = createdRifs.find((item) => item.rif === rif);
    if (rifCreado) {
      const updated = [...records];
      updated[index] = {
        ...updated[index],
        taxpayer_id: rifCreado.taxpayer_id,
        rif,
        name: rifCreado.name,
        amount: "",
      };
      setRecords(updated);
      return;
    }

    // Preparar token y request
    const data = {
      taxpayer_id: session.user.taxpayer_id,
      taxpayer_session: session.user.taxpayer_session,
      rif,
    };
    const token = jwt.sign(data, `${secretKey}`);
    const response = await fetchData(
      `${url}/website/retentions/post/taxpayer_options`,
      { token }
    );

    if (!response) {
      console.error("Error HTTP:", response?.status);
      alert(`Error de red: ${response?.status}`);
      return;
    }

    // console.log("Respuesta de búsqueda de contribuyente:", response);

    // Caso 1: solo 1 contribuyente
    if (response.name) {
      const updatedRecords = [...records];
      updatedRecords[index] = {
        ...updatedRecords[index],
        taxpayer_id: response.taxpayer_id || response.id || "",
        rif,
        name: response.name,
        amount: response.amount || "",
      };
      setRecords(updatedRecords);
      return;
    }

    // Caso 2 o más contribuyentes → abrir modal
    if (response.taxpayers && response.taxpayers.length >= 2) {
      // console.log("Abriendo modal con contribuyentes:", response.taxpayers);
      setMultiOptions(response.taxpayers);
      setCurrentIndex(index);
      setOpenSelect(true);
      return;
    }

    // Ningún contribuyente encontrado
    if (
      (!response.taxpayers || response.taxpayers.length === 0) &&
      !response.name
    ) {
      const creado = createdRifs.find((item) => item.rif === rif);
      if (creado) {
        const updated = [...records];
        updated[index] = {
          ...updated[index],
          rif,
          taxpayer_id: creado.taxpayer_id,
          name: creado.name,
          amount: "",
        };
        setRecords(updated);
        return;
      }

      setRifToCreate(rif);
      setCurrentIndex(index);
      setOpenCreate(true);
      return;
    }

    // Si hay error en la respuesta
    if (response.error) {
      setRifCreateError(response.message || "Error al buscar el contribuyente");
      const updatedRecords = [...records];
      updatedRecords[index] = {
        ...updatedRecords[index],
        rif,
        name: "",
        amount: "",
      };
      setRecords(updatedRecords);
    }
  };

  const handleSubmitRetention = async (event: FormEvent<HTMLFormElement>) => {
    setIsLoading(true);
    event.preventDefault();
    const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
    const secretKey = process.env.NEXT_PUBLIC_NEXTAUTH_SECRET;
    const hasErrors = records.some((record) => {
      return (
        !record.rif?.trim() ||
        !record.invoice_number?.trim() ||
        !record.amount?.trim()
      );
    });

    if (hasErrors) {
      alert("Todos los campos RIF, Factura e Importe deben estar llenos.");
      return;
    }

    const data = {
      id: retention?.id,
      without_retention: clearTable,
      publish: false,
      patent_industry_commerce_id: false,
      taxpayer_retention_ids: records,
      invoice_ids: invoices,
    };
    // console.log(data, "Datos a enviar");

    const token = jwt.sign(data, `${secretKey}`);
    try {
      const response = await fetchData(`${url}/website/retentions/post/edit`, {
        token,
      });

      if (!response.status) {
        console.log("Error al enviar los datos");
      } else {
        router.push("/page/retentions/"); // 👈 redirige a la vista tipo tree
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error submitting retention:", error);
      // console.log("Ocurrió un error al enviar los datos");
      setIsLoading(false);
    }
  };

  function getModal() {
    setShowModal(true);
  }
  function PayModal() {
    setPayModal(true);
  }

  function formatNumberVE(num: number) {
    return new Intl.NumberFormat("es-VE", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(num);
  }

  const handleDownloadPdf = () => {
    const data = {
      record_id: getFromLocalStorage(`retentionId`),
    };

    const token = jwt.sign(data, `${secretKey}`);

    var downloadUrl = `${url}/website/retentions/pdf/retention/${token}`;
    var link = document.createElement("a");
    link.href = downloadUrl;
    link.target = "_blank"; // Abre el enlace en una nueva pestaña
    document.body.appendChild(link);
    link.click();
    // Elimina el enlace del DOM después de la descarga
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (!retention) return;
    const isWithoutRetention = retention.state === "without_retention";
    setClearTable(isWithoutRetention);
    if (isWithoutRetention) {
      // Si está marcado como "sin retenciones", limpiar tabla
      setRecords([]);
      setShowTotal(false);
    } else {
      // Si tiene registros, mostrarlos
      if (Array.isArray(retention.records) && retention.records.length > 0) {
        setRecords(retention.records);
        setShowTotal(true);
      } else {
        setRecords([]);
        setShowTotal(false);
      }
    }
  }, [retention]);

  // useEffect(() => {
  //   if (retention && Array.isArray(retention.records)) {
  //     const datosFormateados: Record[] = retention.records.map(
  //       (record: Record) => {
  //         const rawValue = String(record.amount || "").trim();

  //         // Si ya viene bien (ej: "12,01"), no tocarlo, solo validar
  //         if (!rawValue) return { ...record, amount: "" };

  //         // Convertir a número: "12,01" → 12.01
  //         const normalized = rawValue.replace(",", ".");
  //         const numericValue = parseFloat(normalized);

  //         if (isNaN(numericValue)) {
  //           return { ...record, amount: "" };
  //         }

  //         // Volver a formatear como string con coma y 2 decimales: 12.01 → "12,01"
  //         const formatted = numericValue.toFixed(2).replace(".", ",");

  //         return {
  //           ...record,
  //           amount: formatted,
  //         };
  //       }
  //     );

  //     setRecords(datosFormateados);
  //   }
  // }, [retention]);

  // 👉 Función para formatear montos
  const formatAmount = (value: number | string): string => {
    const numericValue =
      typeof value === "string"
        ? parseFloat(value.replace(/\./g, "").replace(",", "."))
        : value;

    return isNaN(numericValue)
      ? "0,00"
      : numericValue.toLocaleString("de-DE", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  };

  // 👉 Calcular el total
  const amountTotal =
    records && records.length > 0
      ? formatAmount(
          records.reduce((sum, record) => {
            const amountStr = String(record.amount || "").trim();
            if (!amountStr) return sum;
            const numericValue = parseFloat(
              amountStr.replace(/\./g, "").replace(",", ".")
            );
            return sum + (isNaN(numericValue) ? 0 : numericValue);
          }, 0)
        )
      : "0,00";

  useEffect(() => {
    console.log("Estado actual de la retención:", retention?.state);
  }, [retention]);

  if (
    session &&
    session.user &&
    session.user.params &&
    session.user.params.is_retention === false
  ) {
    return <ValidateRetentions />;
  }

  if (isLoading || !retention || !taxpayerSession) {
    return <LoadingOverlay />;
  }
  return (
    <>
      <form onSubmit={handleSubmitRetention}>
        {isLoading && <Carga />}
        <div className="  flex flex-col ">
          <div className=" overflow-hidden relative  ">
            <div className="flex flex-col  items-center justify-center ">
              <div className="mx-auto  mt-1 sm:mt-10 md:mt-10 mb-20">
                <NameTaxpayer data={taxpayerSession} />

                <div className=" bg-gray-100 container shadow-lg rounded-lg p-2 m-2 w-[21rem] sm:w-[80rem] md:w-[80rem]">
                  <div className="flex justify-between items-center mt-2 sm:mt-10 md:mt-1 mb-4 mx-2 sm:mx-20 md:mx-20">
                    <div className="flex items-center">
                      <a href="/page/retentions/">
                        <div className="icono-grande">
                          <FontAwesomeIcon
                            icon={faArrowLeftLong}
                            fontSize={30}
                            className="text-blue-900 cursor-pointer"
                          />
                        </div>
                      </a>
                      <div className="mx-2 mt-1 flex justify-center mb-2 text-xs sm:text-2xl md:text-2xl text-slate-500 font-montserrat">
                        <b>Atrás</b>
                      </div>
                      {(retention.state === "without_retention" ||
                        retention.state === "conciled") && (
                        <button
                          type="button"
                          className="py-1 px-2 border-2 border-zinc-400 hover:bg-zinc-400 hover:text-white text-zinc-400 font-montserrat rounded-lg"
                          onClick={() => {
                            handleDownloadPdf();
                          }}
                        >
                          <p className="text-xs sm:text-base md:text-base">
                            <b>Descargar </b>
                            <FontAwesomeIcon icon={faFilePdf} />
                          </p>
                        </button>
                      )}
                    </div>
                    {/* retention. === "" && */}
                    <div className="justify-end -mt-1  -mr-2">
                      <>
                        {retention.state === "draft" &&
                          recordsLen.length > 0 && (
                            <button
                              type="button"
                              className="justify-center py-1 px-2 mr-2 sm:mr-20 md:mr-2  border-zinc-400 border-2 hover:bg-red-550 text-zinc-400 hover:bg-zinc-400 hover:text-white font-montserrat rounded-lg "
                              onClick={() => {
                                setIsLoading(true);
                                // fetchDataPaymen();
                                PayModal();
                                setIsLoading(false);
                              }}
                            >
                              <p className="flex-1 justify-center  text-xs sm:text-base md:text-base">
                                <b>PAGAR</b>
                              </p>
                            </button>
                          )}
                        {retention.state !== "published" &&
                          retention.state !== "conciled" && (
                            <>
                              <button
                                hidden={showEdit}
                                type="button"
                                className="justify-center py-1  mr-2 sm:mr-20 md:mr-20 px-2 border-lime-600  border-2 hover:bg-lime-600 hover:text-white text-lime-600 font-montserrat rounded-lg "
                                onClick={() => {
                                  setShowEdit(true);
                                }}
                              >
                                <p className="flex-1 justify-center  text-xs sm:text-base md:text-base">
                                  <b>EDITAR</b>
                                </p>
                              </button>
                              <button
                                hidden={!showEdit}
                                type="button"
                                className="justify-center py-1 px-2 mr-2 sm:mr-20 md:mr-20  border-red-700 border-2 hover:bg-red-550 text-red-700 hover:bg-red-700 hover:text-white font-montserrat rounded-lg "
                                onClick={() => {
                                  setShowEdit(false);
                                  location.reload();
                                }}
                              >
                                <p className="flex-1 justify-center  text-xs sm:text-base md:text-base">
                                  <b>CANCELAR</b>
                                </p>
                              </button>
                            </>
                          )}
                      </>
                    </div>
                  </div>
                  <div className="border-b-2 bg-gray-100  mb-5 mt-1"></div>
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    {retention.state !== "draft" &&
                      retention.state == "published" && (
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                              Código
                            </label>
                          </div>

                          <div className="w-2/3">
                            <input
                              disabled
                              className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                              value={retention?.names || ""}
                            />
                          </div>
                        </div>
                      )}
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Contribuyentes
                        </label>
                      </div>

                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={taxpayerSession?.name || ""}
                        />
                      </div>
                    </div>
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Rif
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={taxpayerSession?.rif || ""}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Período
                        </label>
                      </div>
                      <div className="w-2/3">
                        <input
                          disabled
                          className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                          value={retention?.period || ""}
                        />
                      </div>
                    </div>
                  </div>
                  {retention.state !== "draft" &&
                    retention.state == "published" && (
                      <div className="mx-2 sm:mx-28 md:mx-28">
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                              Fecha de pago
                            </label>
                          </div>
                          <div className="w-2/3">
                            <input
                              disabled
                              className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                              value={retention?.payment_date || ""}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  {retention.state !== "draft" &&
                    retention.state == "published" && (
                      <div className="mx-2 sm:mx-28 md:mx-28">
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                              Referencia
                            </label>
                          </div>
                          <div className="w-2/3">
                            <input
                              disabled
                              className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                              value={retention?.reference || ""}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  {retention.state !== "draft" &&
                    retention.state == "published" && (
                      <div className="mx-2 sm:mx-28 md:mx-28">
                        <div className="flex items-center mb-5">
                          <div className="w-1/3 text-left pr-5">
                            <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                              Banco
                            </label>
                          </div>
                          <div className="w-2/3">
                            <input
                              disabled
                              className={`w-full text-xs sm:text-2xl md:text-2xl colorInput placeholder:text-gray-400 pl-1 sm:pl-10 md:pl-10 pt-1 pb-1 px-4 py-2 rounded-3xl focus:outline-none focus:border-indigo-500 font-medium  
                          bg-stone-300 bg-opacity-30 text-blue-900 text-opacity-45"`}
                              value={retention?.bank_account || ""}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  <div className="mx-2 sm:mx-28 md:mx-28">
                    <div className="flex items-center mb-5">
                      <div className="w-1/3 text-left pr-5">
                        <label className="text-blue-900 text-xs sm:text-xl md:text-xl font-montserrat">
                          Sin retenciones
                        </label>
                      </div>
                      <div className="w-2/3">
                        <label className="containers flex">
                          <div className="flex ">
                            <input
                              type="checkbox"
                              id="clearTableCheckbox"
                              name="check"
                              checked={clearTable}
                              disabled={!showEdit}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setClearTable(checked);

                                if (checked) {
                                  setRecords([]);
                                  setShowTotal(false);
                                } else {
                                  if (
                                    retention &&
                                    Array.isArray(retention.records)
                                  ) {
                                    setRecords(retention.records);
                                    setShowTotal(retention.records.length > 0);
                                  }
                                }
                              }}
                              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <div className="checkmark ml-2 p-2"></div>
                            <p className="text-xs text-red-600 mx-5">
                              Marque esta opción si está seguro de que desea
                              publicar el período de retención como Sin
                              retención, pero{" "}
                              <b>
                                se eliminarán todos los datos guardados en los
                                pagos
                              </b>
                              .
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>
                    {!clearTable && (
                      <>
                        <div className="flex justify-start mb-2 text-xs sm:text-xl md:text-xl text-blue-900 font-montserrat">
                          Pagos
                        </div>

                        {/* Contenedor responsivo con scroll horizontal en móviles */}
                        <div className="overflow-x-auto md:overflow-x-visible w-full  ">
                          <table className="min-w-full sm:mr-32 mt-8 text-sm text-left rtl:text-center text-white-fff dark:text-white-fff">
                            <thead className="text-base text-white-fff bg-slate-500">
                              <tr>
                                <th
                                  scope="col"
                                  className="px-4 py-3 whitespace-nowrap"
                                >
                                  RIF
                                </th>
                                <th
                                  scope="col"
                                  className="px-4 py-3 whitespace-nowrap"
                                >
                                  Nombre del contribuyente
                                </th>
                                <th
                                  scope="col"
                                  className="px-4 py-3 whitespace-nowrap"
                                >
                                  Número de Factura
                                </th>
                                <th
                                  scope="col"
                                  className="px-4 py-3 whitespace-nowrap"
                                >
                                  Importe
                                </th>
                                <th
                                  scope="col"
                                  className="px-2 py-2 whitespace-nowrap"
                                >
                                  <FontAwesomeIcon icon={faEllipsis} />
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {records.map((record, index) => (
                                <tr
                                  key={index}
                                  className={
                                    record.without_retention
                                      ? "bg-white border-b dark:bg-white hover:bg-gray-50"
                                      : ""
                                  }
                                >
                                  <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                    <input
                                      type="text"
                                      name="rif"
                                      value={record.rif}
                                      onChange={(e) =>
                                        handleInputChange(e, index)
                                      }
                                      onBlur={(e) =>
                                        searchTaxpayer(e.target.value, index)
                                      }
                                      className="w-full p-1 border border-gray-300 rounded-lg text-slate-500 placeholder:text-base"
                                      placeholder="V000000000 ó E0000000000 o J0000000000"
                                      maxLength={10}
                                      disabled={!showEdit}
                                    />
                                  </td>
                                  <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                    <input
                                      type="text"
                                      disabled
                                      name="name"
                                      value={record.name}
                                      onChange={(e) =>
                                        handleInputChange(e, index)
                                      }
                                      className="w-full p-1 border border-gray-300 rounded-lg text-slate-500 placeholder:text-base"
                                    />
                                  </td>
                                  <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                    <input
                                      type="text"
                                      name="invoice_number"
                                      value={record.invoice_number}
                                      onChange={(e) =>
                                        handleInputChange(e, index)
                                      }
                                      className="w-full p-1 border border-gray-300 rounded-lg text-slate-500 placeholder:text-base"
                                      placeholder="0000000000"
                                      maxLength={10}
                                      disabled={!showEdit}
                                    />
                                  </td>
                                  <td className="px-6 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                    <input
                                      type="text"
                                      name="amount"
                                      inputMode="decimal"
                                      value={record.amount}
                                      onChange={(e) => {
                                        let inputValue = e.target.value;
                                        inputValue = inputValue.replace(
                                          /\./g,
                                          ","
                                        );
                                        const decimalRegex =
                                          /^\d{0,9}(,\d{0,2})?$/;
                                        if (
                                          inputValue === "" ||
                                          decimalRegex.test(inputValue)
                                        ) {
                                          const updatedRecords = [...records];
                                          updatedRecords[index].amount =
                                            inputValue;
                                          setRecords(updatedRecords);
                                        }
                                      }}
                                      onBlur={() => {
                                        const rawValue = String(
                                          records[index].amount || ""
                                        ).trim();
                                        if (!rawValue) return;

                                        const commaCount = (
                                          rawValue.match(/,/g) || []
                                        ).length;
                                        if (commaCount > 1) {
                                          const updatedRecords = [...records];
                                          updatedRecords[index].amount = "";
                                          setRecords(updatedRecords);
                                          return;
                                        }

                                        const normalized = rawValue
                                          .replace(/\./g, "")
                                          .replace(",", ".");
                                        const parsed = parseFloat(normalized);

                                        if (isNaN(parsed)) {
                                          const updatedRecords = [...records];
                                          updatedRecords[index].amount = "";
                                          setRecords(updatedRecords);
                                          return;
                                        }

                                        const formatted = new Intl.NumberFormat(
                                          "de-DE",
                                          {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                          }
                                        ).format(parsed);

                                        const updatedRecords = [...records];
                                        updatedRecords[index].amount =
                                          formatted;
                                        setRecords(updatedRecords);
                                      }}
                                      className="w-full p-1 border border-gray-300 rounded-lg text-slate-500 placeholder:text-base"
                                      placeholder="0,00"
                                      disabled={!showEdit}
                                    />
                                  </td>
                                  <td className="flex py-4 justify-center">
                                    <button
                                      className="trash mr-2"
                                      type="button"
                                      onClick={() => handleRemoveRecord(index)}
                                      disabled={!showEdit}
                                    >
                                      <FontAwesomeIcon
                                        icon={faTrash}
                                        className="text-white ml-0.2"
                                      />
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>

                            {/* Fila de total */}
                            <thead className="text-base text-white-fff bg-slate-500">
                              <tr>
                                <th
                                  scope="col"
                                  className="px-4 py-3 whitespace-nowrap"
                                >
                                  Monto Total
                                </th>
                                <th scope="col" className="px-4 py-3"></th>
                                <th scope="col" className="px-4 py-3"></th>
                                <th scope="col" className="px-4 py-3"></th>
                                <th
                                  scope="col"
                                  className="px-0 py-2 whitespace-nowrap"
                                >
                                  {showTotal && (
                                    <>
                                      {records && records.length > 0
                                        ? records
                                            .reduce((sum, record) => {
                                              const amountStr = String(
                                                record.amount || ""
                                              ).trim();
                                              if (!amountStr) return sum;
                                              const numericValue = parseFloat(
                                                amountStr
                                                  .replace(/\./g, "")
                                                  .replace(",", ".")
                                              );
                                              return (
                                                sum +
                                                (isNaN(numericValue)
                                                  ? 0
                                                  : numericValue)
                                              );
                                            }, 0)
                                            .toLocaleString("de-DE", {
                                              minimumFractionDigits: 2,
                                              maximumFractionDigits: 2,
                                            })
                                        : "0,00"}
                                    </>
                                  )}
                                </th>
                              </tr>
                            </thead>
                          </table>
                        </div>

                        {/* Recibo de Pago (fuera del scroll para mejor UX) */}
                        {retention.state === "conciled" && (
                          <>
                            <div className="text-lg text-blue-900 my-2 font-poppins">
                              Recibo de Pago
                            </div>
                            <div className="overflow-x-auto md:overflow-x-visible w-full">
                              <table className="min-w-full sm:mr-80 mt-2 text-sm text-left text-white-fff dark:text-white-fff">
                                <thead className="text-base text-white-fff bg-slate-500">
                                  <tr>
                                    <th
                                      scope="col"
                                      className="px-4 py-3 whitespace-nowrap"
                                    >
                                      Número
                                    </th>
                                    <th
                                      scope="col"
                                      className="px-4 py-3 whitespace-nowrap"
                                    >
                                      Fecha del recibo
                                    </th>
                                    <th
                                      scope="col"
                                      className="px-4 py-3 whitespace-nowrap"
                                    >
                                      Fecha de vencimiento
                                    </th>
                                    <th
                                      scope="col"
                                      className="px-4 py-3 whitespace-nowrap"
                                    >
                                      Total
                                    </th>
                                    <th
                                      scope="col"
                                      className="px-0 py-2 whitespace-nowrap"
                                    >
                                      Estatus
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {retention.invoices.map(
                                    (invoice: any, index: any) => (
                                      <tr
                                        key={index}
                                        className="bg-white border-b dark:bg-white hover:bg-gray-50"
                                      >
                                        <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                          {invoice.number}
                                        </td>
                                        <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                          {invoice.date_invoice}
                                        </td>
                                        <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                          {invoice.date_due}
                                        </td>
                                        <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                          {invoice.amount_total} Bs.F
                                        </td>
                                        <td className="px-4 py-4 font-medium text-slate-500 whitespace-nowrap dark:text-slate-500">
                                          {invoice.state}
                                        </td>
                                      </tr>
                                    )
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </>
                        )}

                        {/* Botón Añadir Registro */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mx-0 mt-2 gap-2">
                          {showEdit && (
                            <button
                              onClick={() => {
                                handleAddClick();
                                setShowTotal(true);
                              }}
                              type="button"
                              className="text-white bg-slate-500 font-medium rounded-full text-xs md:text-sm px-4 py-2 text-center"
                            >
                              <b>Añadir Registro</b>
                            </button>
                          )}
                          {rifCreateError && (
                            <p className="text-red-600 text-xs sm:text-sm mt-1 sm:mt-0 text-center sm:text-left">
                              {rifCreateError}
                            </p>
                          )}
                        </div>

                        {tableError && (
                          <p className="text-red-600 text-center text-xs sm:text-base mt-2">
                            {tableError}
                          </p>
                        )}
                      </>
                    )}
                    <div className="flex justify-center mx-0">
                      {showEdit && (
                        <button
                          type="button"
                          className="text-white bg-red-500 font-medium rounded-lg  text-xs md:text-sm sm:text-sm px-2 py-2.5 text-center mt-2 cursor-pointer"
                          onClick={(event) => {
                            event.preventDefault();
                            const hasErrors = records.some((record) => {
                              return (
                                !record.rif?.trim() ||
                                !record.invoice_number?.trim() ||
                                !record.amount?.trim()
                              );
                            });

                            if (hasErrors) {
                              setTableError(
                                "Todos los campos RIF, Factura e Importe deben estar llenos."
                              );
                              return;
                            }
                            getModal();
                          }}
                        >
                          <b>Enviar</b>
                        </button>
                      )}
                    </div>
                    <Modal
                      isVisible={showModal}
                      onClose={() => setShowModal(false)}
                    />
                    <EnterPaymentModal
                      isVisible={showPayModal}
                      onClose={() => setPayModal(false)}
                      dataPayment={dataPaymen}
                      amountTotal={amountTotal}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <CreateTaxpayerModal
          open={openCreate}
          setOpen={setOpenCreate}
          rifToCreate={rifToCreate}
          onCreate={handleCreateTaxpayer}
        />

        <SelectTaxpayerModal
          open={openSelect}
          setOpen={setOpenSelect}
          taxpayers={multiOptions}
          onSelect={(selected: { rif: string; name: string; id: number }) => {
            // console.log("Seleccionaste:", selected);
            if (currentIndex !== null) {
              const isDuplicate = records.some(
                (rec, idx) => rec.rif === selected.rif && idx !== currentIndex
              );

              if (isDuplicate) {
                alert("Ya existe este contribuyente en la lista.");
                return;
              }
              const updated = [...records];
              updated[currentIndex] = {
                ...updated[currentIndex],
                rif: selected.rif,
                name: selected.name,
                taxpayer_id: selected.id, // Aseguramos que sea un string
              };
              setRecords(updated);
            }
            setOpenSelect(false);
          }}
        />
      </form>
      <FooterEn />
    </>
  );
}
