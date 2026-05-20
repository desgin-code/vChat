import { FiDownload, FiX } from "react-icons/fi";

export default function ChatImagePreviewModal({ image, fileName, onClose }) {
    if (!image) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">


            <button
                onClick={onClose}
                className="absolute top-6 right-6 text-white text-2xl"
            >
                <FiX />
            </button>


            <div className="relative max-w-3xl w-full p-4">
                <img
                    src={image}
                    alt={fileName}
                    className="rounded-lg max-h-[80vh] mx-auto"
                />
                
            </div>
        </div>
    );
}