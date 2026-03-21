import axios from 'axios';

const api = axios.create({
  // Eğer HTTPS hata veriyorsa geçici olarak HTTP deneyebilirsin
  baseURL: 'http://localhost:5215/api', 
});

export const getCapacityData = async (ay = null, yil = null) => {
  const bugun = new Date();
  const finalAy = ay || (bugun.getMonth() + 1);
  const finalYil = yil || bugun.getFullYear();

  try {
    const response = await api.get(`/Report/capacity`, {
      params: { ay: finalAy, yil: finalYil } // Query string parametrelerini bu şekilde göndermek daha sağlıklıdır
    });
    return response.data;
  } catch (error) {
    console.error("İstek atılamadı:", error);
    throw error;
  }
};