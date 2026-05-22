import React, { useEffect, useState, useRef } from "react";

// Objeto de requisito
type Requisito = {
    config: any;
    record: any;
};

// Interfaz de props
interface Props {
    requisito: Requisito;
    data: {
        code: string;
        code_req: string;
        expedition_date: string;
        expiration_date: string;
        has_payment_receipt: boolean;
        file: File | null;
    };
    onChange: (field: string, value: any) => void;
}

// Prepera un objeto con el base 64 del archivo listo para ser enviado al backend
function generateAttachmentFromFile(
    file: File,
): Promise<{ photo_filename: string; photo: string }> {
    return new Promise((resolve, reject) => {
        // Verifica que el parametro sea instancia de un File
        if (!(file instanceof File)) {
            reject(new Error("Se esperaba un objeto File"));
            return;
        }

        // Se lee el file, y se prepara un objeto con los datos
        const reader = new FileReader();
        reader.onload = () => {
            let strFile = reader.result as any
            const base64 = strFile.split(',')[1];
            resolve({
                photo_filename: file.name,
                photo: base64,
            });
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

const RequisitoItem: React.FC<Props> = ({ requisito, data, onChange }) => {
    // ------ Referencias ------
    const fileRef = useRef<any>(null);

    // ----- Estados Reactivos ------
    const [checked, setChecked] = useState<boolean>(false);
    const [file, setFile] = useState<any>();
    const [error, setError] = useState<string>();

    // Marca dentro del objeto padre el no tengo este requerimiento
    useEffect(() => {
        onChange("has_no_requeriment", checked);
        if (checked) {
            setFile("");  // Limpieza del state File
            fileRef.current.value = "";  // Limpieza del value de la referencia
        }
    }, [checked]);

    // Funcion que convierte el archivo en un objeto attachment 
    // para ser enviado al backend
    useEffect(() => {
        async function convert() {
            const fileConverted = await generateAttachmentFromFile(file);
            onChange("photo", fileConverted);
        }
        if (file) convert();
    }, [file]);

    const handleFileChange = () => {
        // Tamaño maximo permitido por archivo
        const MAX_SIZE = 2 * 1024 * 1024;

        // Obtener la referencia al input
        const file = fileRef.current?.files?.[0];
        // Verificar tamaño
        if (file && file.size > MAX_SIZE) {
            setError("El archivo ingresado supera el tamaño de 2MB");
            // Limpiar el input
            if (fileRef.current) fileRef.current.value = "";
            return;
        }

        setFile(file);
        setError("");
    };

    return (
        <div
            id={`expedient-${requisito.record.id}`}
            className="border-b pb-4 mb-4"
        >
            <p className="text-md font-semibold mb-2">{requisito.config.need_name}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
                {requisito.config.need_number_req && (
                    <div>
                        <label className="block text-sm font-medium">
                            Número
                        </label>
                        <input
                            type="text"
                            value={data.code_req ? data.code_req : ""}
                            onChange={(e) =>
                                onChange("code_req", e.target.value)
                            }
                            disabled={checked}
                            className="w-full border border-gray-300 rounded px-2 py-1 disabled:bg-gray-100"
                        />
                    </div>
                )}

                {requisito.config.need_expedition_date && (
                    <div>
                        <label className="block text-sm font-medium">
                            Fecha de expedición
                        </label>
                        <input
                            type="date"
                            value={data.expedition_date}
                            onChange={(e) =>
                                onChange("expedition_date", e.target.value)
                            }
                            disabled={checked}
                            className="w-full border border-gray-300 rounded px-2 py-1 disabled:bg-gray-100"
                        />
                    </div>
                )}

                {requisito.config.need_expiration_date && (
                    <div>
                        <label className="block text-sm font-medium">
                            Fecha de expiración
                        </label>
                        <input
                            type="date"
                            value={data.expiration_date}
                            onChange={(e) =>
                                onChange("expiration_date", e.target.value)
                            }
                            disabled={checked}
                            className="w-full border border-gray-300 rounded px-2 py-1 disabled:bg-gray-100"
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium"></label>
                    <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        ref={fileRef}
                        onChange={handleFileChange}
                        disabled={checked}
                        className="w-full border border-gray-300 rounded px-2 py-1 disabled:bg-gray-100"
                    />
                    {error && (
                        <p className="text-sm font-semibold italic text-wrap mt-2">
                            {error}
                        </p>
                    )}
                </div>

                {/* // Muestra condicionalmente si el requisito es obligatorio o no */}
                <div>
                    {requisito.config.need_requeriment_obligatory ? (
                        <p className="text-center font-semibold text-orange-700 border align-middle">
                            Este requisito es obligatorio
                        </p>
                    ) : (
                        <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                            <div className="flex flex-col items-center h-full">
                                <label className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center">
                                    ¿Lo Tengo?
                                </label>
                                <label className="flex items-center switch">
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => {
                                            setError("");
                                            // Marca el registro con el cambio correspondiente
                                            setChecked((prev) => !prev);
                                        }}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RequisitoItem;
