import React, { useState, useRef, useEffect } from "react";

import Image from "next/image";

import axios from "axios";
import { set } from "mongoose";

interface ImageUploaderProps {
  buttonIndex: number;
  onImageUpload: (
    fileName: string,
    response: any,
    index: number,
    file: File | null,
    binary: ArrayBuffer | null
  ) => void;
  uploadedImageNames: string[];
  uploadedImageIds: number[];
}

function ImageUploader({
  buttonIndex,
  onImageUpload,
  uploadedImageNames,
}: ImageUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedButton, setSelectedButton] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const url = process.env.NEXT_PUBLIC_URL_INSTANCE;
  const [error, setError] = useState<string | null>(null);
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (file) {
      // Validación de tipo de archivo
      if (!["image/png", "image/jpeg", "application/pdf"].includes(file.type)) {
        setError("Solo se permiten archivos de tipo PNG, JPEG o PDF");
        return; // Detén la ejecución si el archivo no es válido
      }

      // Validación de tamaño de archivo
      if (file.size > 3000000) {
        setError("Los archivos no pueden pesar más de 3 MB");
        return; // Detén la ejecución si el archivo es demasiado grande
      }
      setError("");

      setSelectedFile(file);
      // console.log(file);

      const formData = new FormData();
      formData.append("file", file);
      const preview = URL.createObjectURL(file);
      setImagePreview(preview);
      setSelectedButton(buttonIndex);

      const reader = new FileReader();
      reader.onload = async (e) => {
        const binary = e.target?.result as ArrayBuffer;

        try {
          const response = await axios.post(
            `${url}/website/patent/create/photo/establishment`,
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (response.data) {
            onImageUpload(
              file.name,
              response.data.id,
              buttonIndex,
              file,
              binary
            );
          }
        } catch (error) {
          console.error("Error fetching data:", error);
          setError("Error al subir la imagen");
        }
      };

      reader.readAsArrayBuffer(file);
    }
  };

  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div>
      <input
        type="file"
        id={`file-input-${buttonIndex}`}
        accept="image/*,.pdf"
        style={{ display: "none" }}
        onChange={handleFileChange}
        ref={fileInputRef}
      />

      <>
        {selectedButton === buttonIndex && imagePreview ? (
          <div className="flex flex-row items-center gap-3">
            {selectedFile?.type === "application/pdf" ? (
             <div className="flex flex-col items-center justify-center bg-gray-200 w-[80px] h-[80px] border rounded-lg shrink-0">
               <span className="text-base font-bold mt-1">PDF</span>
               <span className="text-[9px] text-center truncate w-full px-1">{selectedFile.name}</span>
             </div>
            ) : (
              <Image
                src={imagePreview}
                className="object-cover bg-gray-200 rounded-lg shrink-0"
                width={80}
                height={80}
                alt="Imagen cargada"
              />
            )}
            <div className="flex flex-col space-y-1">
               <button 
                 type="button"
                 className="bg-blue-600 text-white text-[10px] px-3 py-1 rounded cursor-pointer hover:bg-blue-700 text-center whitespace-nowrap"
                 onClick={(e) => {
                   e.preventDefault();
                   window.open(imagePreview || '', '_blank');
                 }}
               >Ver</button>
               <button 
                 type="button"
                 className="bg-gray-600 text-white text-[10px] px-3 py-1 rounded cursor-pointer hover:bg-gray-700 text-center whitespace-nowrap"
                 onClick={(e) => {
                   e.preventDefault();
                   if (fileInputRef.current) fileInputRef.current.click();
                 }}
               >Cambiar</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={handleButtonClick} className="w-full flex items-center justify-center">
            <Image
              src="/upload_image.svg"
              className="object-cover justify-center bg-gray-200 rounded-lg"
              width={100}
              height={100}
              alt="Subir imagen"
            />
          </button>
        )}
      </>
      {error && (
        <p className="text-red-600  flex justify-center md:ml-36 sm:ml-36 text-xs">
          {error}
        </p>
      )}
    </div>
  );
}

export default ImageUploader;
