import { useEffect, useRef, useState } from "react";
import { getSertifikasiProdi } from "../service/sertifikasiService";
import { FiClipboard } from "react-icons/fi";
import type { Sertifikasi } from "../types/sertifikasi";

import {
  getMahasiswaAsesmen,
  saveBulkAsesmen,
} from "../service/asesmenService";

import type { StatusAsesmen, MahasiswaAsesmen } from "../types/asesmen";

import { toastSuccess, toastError } from "../utils/alert";
import TableSkeleton from "../components/ui/TableSkeleton";
import AsesmenTable from "../components/asesmen/AsesmenTable";
import { cn } from "../utils/utils";
import { usePageTitle } from "../hooks/usePageTitle";

type FileMap = {
  [key: number]: File | null;
};

export default function AsesmenPage() {
  usePageTitle("Student Assessment");

  const [data, setData] = useState<MahasiswaAsesmen[]>([]);
  const [sertifikasi, setSertifikasi] = useState<Sertifikasi | null>(null);
  const [loading, setLoading] = useState(true);

  const [sertifikasiList, setSertifikasiList] = useState<Sertifikasi[]>([]);
  const [sertifikasiId, setSertifikasiId] = useState<number | null>(null);
  const [files, setFiles] = useState<FileMap>({});
  const lockedIds = useRef<Set<number>>(new Set());

  const fetchData = async () => {
    if (!sertifikasiId) return;

    try {
      setLoading(true);

      const result = await getMahasiswaAsesmen(sertifikasiId);

      setSertifikasi(result.sertifikasi);
      setData(result.data);
      lockedIds.current = new Set(
        result.data.filter((mhs: MahasiswaAsesmen) => mhs.status).map((mhs: MahasiswaAsesmen) => mhs.id)
      );
    } catch (error) {
      console.error(error);
      await toastError("Failed to fetch student data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSertifikasi();
  }, []);

  useEffect(() => {
    fetchData();
  }, [sertifikasiId]);

  const fetchSertifikasi = async () => {
    try {
      const result = await getSertifikasiProdi();
      setSertifikasiList(result.data);
      setSertifikasiId(null);

    } catch (error) {
      console.error(error);
    }
  };

  const handleChangeStatus = (id: number, value: StatusAsesmen) => {
    setData((prev) =>
      prev.map((mhs) =>
        mhs.id === id ? { ...mhs, status: value } : mhs
      )
    );
  };

  const handleUpload = (id: number, file?: File) => {
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toastError("Maximum file size is 5MB");
      return;
    }

    const allowed = [
      "application/pdf",
      "image/png",
      "image/jpeg",
    ];

    if (!allowed.includes(file.type)) {
      toastError("File format must be PDF, PNG, or JPG");
      return;
    }

    setFiles((prev) => ({
      ...prev,
      [id]: file,
    }));
  };

  const handleSave = async () => {
    const newlyFilled = data.filter(
      (mhs) => !lockedIds.current.has(mhs.id) && mhs.status
    );

    if (newlyFilled.length === 0) {
      return toastError("No new assessment to save");
    }

    for (const mhs of newlyFilled) {
      if (mhs.status === "Kompeten" && !files[mhs.id]) {
        return toastError(`Certification proof for ${mhs.nama} is required`);
      }
    }

    try {
      const formData = new FormData();
      formData.append("sertifikasi_id", String(sertifikasi?.id));
      formData.append("tanggal_asesmen", new Date().toISOString().split("T")[0]);
      newlyFilled.forEach((mhs, index) => {
        formData.append(`asesmens[${index}][user_id]`, String(mhs.id));
        formData.append(`asesmens[${index}][status_kompetensi]`, mhs.status || "");
        formData.append(`asesmens[${index}][catatan]`, "");
        if (files[mhs.id]) {
          formData.append(`asesmens[${index}][bukti_pendukung]`, files[mhs.id] as File);
        }
      });

      await saveBulkAsesmen(formData);
      await fetchData();

      toastSuccess("Assessment saved successfully");
    } catch (error: any) {
      console.error(error);
      toastError(error.response?.data?.message || "Failed to save assessment");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Student Assessment
          </h1>

          <p className="text-sm text-gray-500">
            Input assessment results & upload certification proofs
          </p>
        </div>
      </div>

      {/* FILTER */}
      <div className="bg-white rounded-2xl shadow border border-gray-100 p-5">
        <div>
          <label className="text-sm text-gray-600">
            Certification
          </label>

          <select
            className="w-full mt-1 p-2 border border-gray-300 rounded-lg focus:outline-none"
            value={sertifikasiId ?? ""}
            onChange={(e) => {
              const val = e.target.value;
              setSertifikasiId(val === "" ? null : Number(val));
            }}
          >
            <option value="" disabled>Select Certification</option>
            {sertifikasiList.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nama_sertifikasi}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* INFO */}
      <div className="bg-white rounded-2xl shadow border border-gray-100 p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <p className="text-sm text-gray-500">Certification</p>
            <h2 className="text-xl font-bold text-gray-800">
              {sertifikasi ? sertifikasi.nama_sertifikasi : "-"}
            </h2>
          </div>

          <div>
            <p className="text-sm text-gray-500">Institution</p>
            <h2 className="text-lg font-semibold text-gray-700">
              {sertifikasi ? sertifikasi.lembaga : "-"}
            </h2>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow border border-gray-100 overflow-hidden">
        {/* HEADER */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">
              Student Data
            </h2>

            <p className="text-sm text-gray-500">
              Total {sertifikasiId ? data.length : 0} students
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={!sertifikasiId || loading}
            className={cn("px-5 py-2.5", "rounded-xl bg-[#4647AE] text-white hover:bg-[#3d3ea0] disabled:bg-gray-300 disabled:cursor-not-allowed transition")}>
            Save Assessment
          </button>
        </div>

        {loading && sertifikasiId ? (
          <TableSkeleton />
        ) : !sertifikasiId ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="w-16 h-16 bg-indigo-50 text-[#4647AE] rounded-full flex items-center justify-center mb-4">
              <FiClipboard size={28} />
            </div>
            <h3 className="text-base font-semibold text-gray-700">No Certification Selected</h3>
            <p className="text-sm text-gray-400 max-w-sm mt-1">
              Please select a certification from the dropdown above to load the list of participating students.
            </p>
          </div>
        ) : data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center text-gray-500">
            <p className="text-sm">No students registered for this certification.</p>
          </div>
        ) : (
          <AsesmenTable
            data={data}
            files={files}
            onChangeStatus={handleChangeStatus}
            onUpload={handleUpload}
          />
        )}
      </div>
    </div>
  );
}