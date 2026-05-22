export const validateSizeFiles = (requirements: any[]) => {
    const FILE_SIZE = 7000000 // 7 MB en 
    // Filtrar todos los requisitos que posean clave file entre sus propiedades
    const requirementsWithFiles = requirements.filter( file => {
      if (file?.file) return file
    })

    // Obtener tamaño
    const totalBytes = requirementsWithFiles.reduce((acumulator, current) => {
      return acumulator + (current.file?.size || 0);
    }, 0);

    // Retorna true cuando se excede el tamaño valido
    if (totalBytes >= FILE_SIZE) return true;
    return false;
  }
export const toBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        reject(new Error('No se pudo leer el archivo como base64'));
      }
    };
    reader.onerror = reject;
  });
};

