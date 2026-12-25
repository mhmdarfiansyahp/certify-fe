import { useEffect, useState } from "react";

import { getStatusKompetensi } from "../service/kompetensiService";
import type { Kompetensi } from "../types/kompetensi";
import { toastError } from "../utils/alert";

import TableSkeleton from "../components/ui/TableSkeleton";
import StatusKompetensiTable from "../components/kompetensi/StatusKompetensiTable";
import { usePageTitle } from "../hooks/usePageTitle";

export default function StatusKompetensiPage() {
    usePageTitle("Competency Status");

    const [data, setData] = useState<Kompetensi[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const result = await getStatusKompetensi();
            setData(result.data);
        } catch (error) {
            console.error(error);

            toastError("Failed to fetch competency data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    return (
        <div className="bg-gray-50 p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        Competency Status
                    </h1>

                    <p className="text-sm text-gray-500">
                        Certification information and user competency status
                    </p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow border border-gray-100 overflow-hidden">
                <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h2 className="font-semibold text-gray-800">
                            Competency Data
                        </h2>

                        <p className="text-sm text-gray-500">
                            {data.length} {data.length === 1 ? "certification" : "certifications"}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <TableSkeleton />
                ) : (
                    <StatusKompetensiTable data={data} />
                )}
            </div>
        </div>
    );
}