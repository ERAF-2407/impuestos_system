export default async function fetchDataNoCache(url: string, data?: any) {
  try {
    const options: RequestInit = {
      method: data ? 'POST' : 'GET',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (data) {
      options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    if (result.result) {
      return JSON.parse(result.result);
    }
    
    return result;
  } catch (error) {
    console.error("Error fetching data:", error);
    return null;
  }
}