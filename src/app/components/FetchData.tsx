import axios from "axios";

export default async function fetchData(url: any, data: any) {
  try {
    // Elimina el protocolo (http:// o https://) para evitar contar esas barras
    const withoutProtocol = url.replace(/^https?:\/\//, '');

    // Cuenta las barras restantes en la ruta
    const slashCount = (withoutProtocol.match(/\//g) || []).length;
    
    if (slashCount > 0){
      const response = await axios.post(url, data, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (response.data.result) {
        return JSON.parse(response.data.result);
      }
    }
  } catch (error) {
    // console.error("Error fetching data:", error);
    return null;
  }
}
