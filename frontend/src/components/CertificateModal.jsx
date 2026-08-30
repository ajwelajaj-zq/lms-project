import { useEffect } from "react";
import confetti from "canvas-confetti";
import { Award, Printer, X, ShieldCheck } from "lucide-react";

export default function CertificateModal({ certificate, onClose }) {
  useEffect(() => {
    try {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
    } catch {
      // ignore if confetti unavailable
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (!certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-2xl bg-slate-900 border border-amber-500/40 p-6 sm:p-8 text-center shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Certificate Content Frame */}
        <div className="border-2 border-amber-500/50 rounded-xl p-6 bg-slate-950/70">
          <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto mb-3">
            <Award className="w-7 h-7" />
          </div>

          <p className="text-[11px] uppercase tracking-widest text-amber-400 font-bold font-mono">
            Certificate of Completion
          </p>

          <h2 className="text-xl sm:text-2xl font-bold text-white mt-1 mb-3">
            E-Learning LMS Portal
          </h2>

          <p className="text-xs text-slate-400 italic mb-1">
            This certificate is awarded to
          </p>

          <h3 className="text-xl sm:text-2xl font-bold text-amber-300 my-2">
            {certificate.studentName || "Student"}
          </h3>

          <p className="text-xs text-slate-300 max-w-md mx-auto mb-4">
            for successfully completing all lessons and passing the assessment in
          </p>

          <div className="bg-slate-900 border border-slate-800 rounded-lg py-2 px-3 max-w-md mx-auto mb-5">
            <span className="text-xs sm:text-sm font-semibold text-indigo-300">
              {certificate.courseTitle || "Course"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-800 text-left text-[11px]">
            <div>
              <p className="text-slate-500">Date Issued</p>
              <p className="font-semibold text-slate-200">
                {certificate.issuedAt
                  ? new Date(certificate.issuedAt).toLocaleDateString()
                  : new Date().toLocaleDateString()}
              </p>
            </div>

            <div>
              <p className="text-slate-500">Credential ID</p>
              <p className="font-mono font-bold text-amber-400 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                {certificate.certificateId || "CERT-VERIFIED"}
              </p>
            </div>

            <div className="col-span-2 sm:col-span-1 sm:text-right">
              <p className="font-serif italic text-amber-200">Rahul Sharma</p>
              <p className="text-[10px] text-slate-500">Course Instructor</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-center gap-3 mt-5">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print Certificate
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
