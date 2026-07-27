import { useState, useEffect } from "react";
import {
    FiCheckCircle,
    FiXCircle,
    FiArrowLeft,
    FiCreditCard,
    FiShield,
} from "react-icons/fi";
import { FaQrcode } from "react-icons/fa";
import { useNavigate, useSearchParams } from "react-router-dom";
import logoCertify from "../assets/certify_logo-removebg-preview.svg";

import type { SertifikasiVerificationResult } from "../types/sertifikasi";
import { verifyCertificate } from "../service/verificationService";
import QrScannerModal from "../components/scanCertificate/QrScannerModal";
import CertificateResultCard from "../components/scanCertificate/CertificateResultCard";
import { cn } from "../utils/utils";
import { usePageTitle } from "../hooks/usePageTitle";

export default function CertificateVerificationPage() {
    usePageTitle("Certificate Verification");

    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const [code, setCode] = useState("");
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [certificate, setCertificate] = useState<SertifikasiVerificationResult | null>(null);

    const executeVerification = async (targetCode: string) => {
        const cleanCode = extractCode(targetCode);

        if (!cleanCode) {
            setError("Please enter a certificate number first.");
            return;
        }

        setLoading(true);
        setError("");
        setCertificate(null);

        try {
            const data = await verifyCertificate(cleanCode);
            setCertificate(data);
        } catch (err: any) {
            setError(err.message || "Failed to verify certificate.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const queryCode = searchParams.get("code");
        if (queryCode) {
            setCode(queryCode);
            executeVerification(queryCode);
        }
    }, [searchParams]);

    const handleScanSuccess = (scannedCode: string) => {
        const cleanCode = extractCode(scannedCode);
        setCode(cleanCode);
        setIsScannerOpen(false);
        executeVerification(cleanCode);
    };

    const handleVerify = (e: React.FormEvent) => {
        e.preventDefault();
        executeVerification(code);
    };

    const extractCode = (input: string) => {
        try {
            if (input.startsWith("http://") || input.startsWith("https://")) {
                const url = new URL(input);
                // Get query param ?code=... if available
                const codeParam = url.searchParams.get("code");
                if (codeParam) return codeParam;

                // Or get the last segment if URL format is /verify/CRT-XXXX
                const segments = url.pathname.split("/").filter(Boolean);
                return segments[segments.length - 1] || input;
            }
        } catch (e) {
            // If NOT a valid URL, use raw string
        }
        return input.trim();
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-900 px-4 py-12">
            <div className="w-full max-w-lg">
                {/* Header / Brand Logo */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center p-3 bg-white border border-gray-200 rounded-2xl shadow-sm mb-3">
                        {logoCertify ? (
                            <img src={logoCertify} alt="Certify Logo" className="h-10 object-contain" />
                        ) : (
                            <FiShield className="text-2xl text-indigo-600" />
                        )}
                    </div>

                    <h1 className="text-xl font-bold text-indigo-900 tracking-wide">CERTIFY</h1>
                    <p className="text-sm font-semibold text-gray-700 mt-2">
                        Student Certification & Competency Platform
                    </p>

                    <div className="mt-2">
                        <span className="text-xs text-gray-500 bg-gray-200/60 py-1 px-4 rounded-full inline-block">
                            Log in to manage assessment data and certificates
                        </span>
                    </div>
                </div>

                {/* Main Card Box */}
                <div className="bg-white border border-gray-200/80 rounded-2xl p-8 shadow-sm">
                    <div className="text-center mb-6">
                        <h2 className="text-xl font-bold text-gray-800">Certificate Verification</h2>
                        <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                            Enter the certificate number or scan the QR code to validate document authenticity.
                        </p>
                    </div>

                    <form onSubmit={handleVerify} className="space-y-4">
                        <div>
                            <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-2">
                                CERTIFICATE NUMBER
                            </label>

                            <div className="relative">
                                <FiCreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                <input
                                    type="text"
                                    placeholder="e.g. CRT-2024-XXXX"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    className={cn("w-full pl-11 pr-4 py-3 bg-gray-50/70 border border-gray-200 rounded-xl text-sm",
                                        "text-gray-800 placeholder-gray-400 outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20",
                                        "focus:border-indigo-600 transition")}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={cn("w-full py-3.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99]",
                                "transition duration-150 text-white font-medium text-sm shadow-md shadow-indigo-200",
                                "flex items-center justify-center gap-2 disabled:opacity-50")}
                        >
                            <FiCheckCircle className="text-base" />
                            {loading ? "Checking..." : "Verify Authenticity"}
                        </button>
                    </form>

                    <div className="relative my-6 text-center">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200"></div>
                        </div>
                        <span className="relative bg-white px-4 text-xs text-gray-400">or</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsScannerOpen(true)}
                        className={cn(
                            "w-full py-3.5 px-4 rounded-xl border border-gray-300 bg-white hover:bg-gray-50",
                            "text-gray-700 font-semibold text-sm transition flex items-center justify-center gap-2.5 shadow-sm"
                        )}
                    >
                        <FaQrcode className="text-lg text-gray-800" />
                        Scan QR Code
                    </button>

                    {certificate && <CertificateResultCard certificate={certificate} />}

                    {error && (
                        <div className="mt-4 p-3.5 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2.5 text-red-600 text-xs font-medium">
                            <FiXCircle className="text-base shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <div className="mt-6 text-center">
                        <button
                            type="button"
                            onClick={() => navigate("/login")}
                            className="text-xs text-gray-500 hover:text-gray-800 font-medium inline-flex items-center gap-1.5 transition"
                        >
                            <FiArrowLeft />
                            Back to Login
                        </button>
                    </div>
                </div>
            </div>

            <QrScannerModal
                isOpen={isScannerOpen}
                onClose={() => setIsScannerOpen(false)}
                onScanSuccess={handleScanSuccess}
            />
        </div>
    );
}