export interface Sertifikasi {
  id: number;
  prodi_id: number;
  nama_sertifikasi: string;
  lembaga: string;
  level: "Nasional" | "Internasional";
  tanggal_sertifikasi: string;
  scheme_code: string;
  status: boolean;

  prodi?: {
    id: number;
    nama_prodi: string;
  };
}

export interface SertifikasiVerificationResult {
  certificate_number: string;
  student_name: string;
  competency_name: string;
  issue_date: string;
  status: "valid" | "expired" | "invalid";
}