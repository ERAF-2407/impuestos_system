import React, { useState, useEffect } from "react";

const RequisitoItem: React.FC<any> = ({ requisito, funtionDownloadImagen }) => {

    // console.log(requisito)
    const [checked, setChecked] = useState(requisito.record.has_no_requeriment);

    // Monta el componente con el valor indicado en el requeriment
    useEffect(()=>{
        setChecked(requisito.record.has_no_requeriment);
    }, [])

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
                            value={requisito.record.code_req || ""}
                            disabled={true}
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
                            value={requisito.record.expedition_date}
                            disabled={true}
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
                            value={requisito.record.expiration_date}
                            disabled={true}
                            className="w-full border border-gray-300 rounded px-2 py-1 disabled:bg-gray-100"
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-center">Adjunto</label>
                    <button
                        onClick={(e)=> {
                            e.preventDefault()
                            funtionDownloadImagen(requisito.record.attachment_id)
                        }}
                        className="text-blue-600 underline text-sm"
                    >
                        {requisito.record.filename}
                    </button>
                </div>
                {/* {
                    checked && (<div>
                                    <p>No tiene el requisito</p>
                                </div>)
                } */}
                {/* <div>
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
                                        // onChange={(e) =>
                                        //     setChecked(!checked)
                                        // }
                                        disabled={true}
                                    />
                                    <span className="slider"></span>
                                </label>
                            </div>
                        </div>
                    )}
                </div> */}
                <div>
                    <div className="flex-shrink-0 w-48 px-2 md:w-auto md:flex-shrink-[unset] md:px-0">
                        <div className="flex flex-col items-center h-full">
                            <label className="text-blue-900 sm:text-base md:text-base text-xs mb-2 text-center">
                                ¿Lo Tengo?
                            </label>
                            <label className="flex items-center switch">
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    // onChange={(e) =>
                                    //     setChecked(!checked)
                                    // }
                                    disabled={true}
                                />
                                <span className="slider"></span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RequisitoItem;
