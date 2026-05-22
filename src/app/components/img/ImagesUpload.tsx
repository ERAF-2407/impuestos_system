import React, { useRef, useState } from 'react'
import Image from "next/image";
import { toBase64 } from '@/utils/file_utils';
import { options } from '@/types/image';



export default function UploadImage({
  setFile,
  setThereFile
}:{
    setFile:React.Dispatch<React.SetStateAction<{
    filename: string;
    mimetype: string;
    base64: unknown;
    } | null>>
    setThereFile:React.Dispatch<React.SetStateAction<boolean>>
}) {
    const [error,setError] = useState<string>('');
    const [imagePreview,setImagePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    

    const SubmitImage = async (e:React.ChangeEvent<HTMLInputElement>)=> {
        const file = e.target.files?.[0];
        if(file){
                                    
            if (!["image/png", "image/jpeg"].includes(file.type)) {
                setError("Solo se permiten archivos de tipo PNG o JPEG");
                return; // Detén la ejecución si el archivo no es válido
            }             
            if (file.size > 3000000) {
                setError("Las imágenes no pueden pesar más de 3 MB");
                return; // Detén la ejecución si el archivo es demasiado grande
            }
            setError("");
            
            const base64 = await toBase64(file)
            
            const fileSend = {
                filename:file.name,
                mimetype:file.type,
                base64:base64
            }
            setFile(fileSend)
            
            const preview = URL.createObjectURL(file);
            setImagePreview(preview)
            setThereFile(true)
        }
        
    }
    const handleButtonClick = () => {
        if(fileInputRef.current){
            fileInputRef.current.click();
        }
    }

  return (
    <div className='flex justify-start mt-2'>
        
        <input
            type="file"
            accept='image/*'
            onChange={SubmitImage}
            style={{ display: "none" }}
            ref={fileInputRef}
        />
        
        <button type='button' onClick={handleButtonClick}>
            {imagePreview ?(
                <Image
                    src={imagePreview}
                    className='object-cover justify-end bg-gray-200'
                    width={100}
                    height={100}
                    alt='Imagen cargada'
                />
            ):(
                <Image
                    src='/upload_image.svg'
                    className='object-cover justify-end bg-gray-200'
                    width={100}
                    height={100}
                    alt='Subir imagen'
                />
            )}
        </button>

        {error && (
        <p className="text-red-600 mt-1 text-sm">
          {error}
        </p>
      )}
    </div>
  )
}
