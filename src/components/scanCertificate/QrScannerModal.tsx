import { useEffect, useRef, useState } from "react";
import { Html5Qrcode, Html5QrcodeScanner } from "html5-qrcode";
import * as pdfjsLib from "pdfjs-dist";
import { FiX, FiUploadCloud, FiCamera } from "react-icons/fi";

pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

interface QrScannerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onScanSuccess: (decodedText: string) => void;
}

export default function QrScannerModal({
    isOpen,
    onClose,
    onScanSuccess,
}: QrScannerModalProps) {
    const [scanMode, setScanMode] = useState<"camera" | "file">("camera");
    const [fileError, setFileError] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!isOpen || scanMode !== "camera") return;

        const scanner = new Html5QrcodeScanner(
            "qr-reader",
            {
                fps: 10,
                qrbox: { width: 220, height: 220 },
            },
            false
        );

        scanner.render(
            (decodedText) => {
                onScanSuccess(decodedText);
                scanner.clear();
                onClose();
            },
            () => { }
        );

        return () => {
            scanner.clear().catch((error) => console.error("Failed to clear scanner", error));
        };
    }, [isOpen, scanMode]);

    if (!isOpen) return null;

    const handleFileUpload = async (file: File) => {
        setFileError("");
        const html5QrCode = new Html5Qrcode("qr-file-reader");

        try {
            let imageToScan: File | string = file;

            if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
                const arrayBuffer = await file.arrayBuffer();
                const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

                const page = await pdf.getPage(1);
                const viewport = page.getViewport({ scale: 2.0 });

                const canvas = document.createElement("canvas");
                const context = canvas.getContext("2d");
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                if (context) {
                    await page.render({
                        canvasContext: context,
                        viewport: viewport,
                        canvas: canvas
                    }).promise;
                    imageToScan = canvas.toDataURL("image/png");
                }
            }

            let decodedText = "";
            if (typeof imageToScan === "string") {
                const imageFile = await fetch(imageToScan)
                    .then((res) => res.blob())
                    .then((blob) => new File([blob], "pdf_page.png", { type: "image/png" }));
                decodedText = await html5QrCode.scanFile(imageFile, true);
            } else {
                decodedText = await html5QrCode.scanFile(imageToScan, true);
            }

            onScanSuccess(decodedText);
            onClose();
        } catch (err) {
            setFileError("QR Code was not detected in this file. Please ensure the QR Code is clearly visible.");
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
            <div className="bg-white w-full max-w-md rounded-2xl p-6 relative shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-base font-bold text-gray-800">Scan QR Code</h3>
                    <button
                        onClick={onClose}
                        className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition"
                    >
                        <FiX className="text-xl" />
                    </button>
                </div>

                {/* Tab Switcher (Camera vs File Upload) */}
                <div className="flex bg-gray-100 p-1 rounded-xl mb-4 text-xs font-semibold">
                    <button
                        onClick={() => setScanMode("camera")}
                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${scanMode === "camera" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500"
                            }`}
                    >
                        <FiCamera /> Camera
                    </button>
                    <button
                        onClick={() => setScanMode("file")}
                        className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition ${scanMode === "file" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500"
                            }`}
                    >
                        <FiUploadCloud /> Upload / Drag File
                    </button>
                </div>

                {scanMode === "camera" && (
                    <div id="qr-reader" className="overflow-hidden rounded-xl border border-gray-200"></div>
                )}

                {/* File Drag & Drop Mode */}
                {scanMode === "file" && (
                    <div>
                        <div id="qr-file-reader" className="hidden"></div>
                        <div
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                    handleFileUpload(e.dataTransfer.files[0]);
                                }
                            }}
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-gray-300 hover:border-indigo-500 hover:bg-indigo-50/30
                                       rounded-2xl p-8 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2"
                        >
                            <FiUploadCloud className="text-3xl text-indigo-600 mb-1" />
                            <p className="text-xs font-semibold text-gray-700">
                                Click to select an image or drag & drop here
                            </p>
                            <p className="text-[10px] text-gray-400">Supports PNG, JPG, JPEG, or PDF formats</p>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*,application/pdf"
                                className="hidden"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        handleFileUpload(e.target.files[0]);
                                    }
                                }}
                            />
                        </div>

                        {fileError && (
                            <p className="text-xs text-red-500 mt-3 text-center font-medium">{fileError}</p>
                        )}
                    </div>
                )}

                <p className="text-xs text-gray-500 text-center mt-4">
                    {scanMode === "camera"
                        ? "Point your camera at the QR Code on the certificate."
                        : "Select an image or PDF file containing a clearly visible QR Code."}
                </p>
            </div>
        </div>
    );
}