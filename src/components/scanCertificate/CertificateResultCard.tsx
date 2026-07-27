import { FiCheckCircle, FiXCircle, FiUser, FiAward, FiCalendar } from "react-icons/fi";
import type { SertifikasiVerificationResult } from "../../types/sertifikasi";
import { cn } from "../../utils/utils";

interface CertificateResultCardProps {
    certificate: SertifikasiVerificationResult;
}

export default function CertificateResultCard({ certificate }: CertificateResultCardProps) {
    const isValid = certificate.status === "valid";

    const getStatusMessage = () => {
        switch (certificate.status) {
            case "valid":
                return "Valid Document & Verified in System";
            case "expired":
                return "Certificate Expired";
            case "invalid":
            default:
                return "Invalid or Unverified Certificate";
        }
    };

    return (
        <div className="mt-6 pt-6 border-t border-gray-100">
            <div className={cn(
                "flex items-center gap-2 p-3.5 rounded-xl mb-4 text-xs font-semibold border",
                isValid
                    ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                    : "text-amber-700 bg-amber-50 border-amber-200"
            )}>
                {isValid ? (
                    <FiCheckCircle className="text-lg shrink-0 text-emerald-600" />
                ) : (
                    <FiXCircle className="text-lg shrink-0 text-amber-600" />
                )}
                <span>{getStatusMessage()}</span>
            </div>

            <div className="space-y-3 bg-gray-50/80 p-4 rounded-xl border border-gray-200/60 text-xs">
                <div className="flex items-start gap-3">
                    <FiUser className="text-gray-400 text-sm mt-0.5 shrink-0" />
                    <div>
                        <p className="text-gray-400">Certificate Holder</p>
                        <p className="font-semibold text-gray-800 text-sm">{certificate.student_name}</p>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    <FiAward className="text-gray-400 text-sm mt-0.5 shrink-0" />
                    <div>
                        <p className="text-gray-400">Competency Field</p>
                        <p className="font-semibold text-gray-800 text-sm">{certificate.competency_name}</p>
                    </div>
                </div>

                <div className="flex items-start gap-3">
                    <FiCalendar className="text-gray-400 text-sm mt-0.5 shrink-0" />
                    <div>
                        <p className="text-gray-400">Issue Date</p>
                        <p className="font-semibold text-gray-800 text-sm">{certificate.issue_date || "-"}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}