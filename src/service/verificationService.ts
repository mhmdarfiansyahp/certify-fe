import api from "../api/axios";
import type { SertifikasiVerificationResult } from "../types/sertifikasi";

export const verifyCertificate = async (code: string): Promise<SertifikasiVerificationResult> => {
  try {
    const response = await api.get(`/verify-certificate/${code}`);
    return response.data.data;
  } catch (error: any) {
    if (error.response?.data?.message) {
      throw new Error(error.response.data.message);
    }
    throw new Error("Nomor sertifikat tidak ditemukan atau tidak valid.");
  }
};