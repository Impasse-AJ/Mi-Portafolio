import { Download, FileText, X } from 'lucide-react';

interface ModalCurriculumProps {
  isOpen: boolean;
  onClose: () => void;
}

const CV_PDF_PATH = '/cv-abraham-pauta.pdf';

export default function ModalCurriculum({ isOpen, onClose }: ModalCurriculumProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm animate-fadeIn print:hidden dark:bg-black/80 md:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Currículum vitae de Abraham Pauta"
      onClick={onClose}
    >
      <div
        className="relative flex h-[94vh] w-[min(94vw,860px)] flex-col overflow-hidden rounded-2xl border border-[#d2d2d7] bg-white shadow-2xl dark:border-[#3a3a3c] dark:bg-[#111111] dark:shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-[#d2d2d7] dark:border-[#3a3a3c] bg-[#f5f5f7] dark:bg-[#1c1c1e] px-3 py-2.5 md:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#0891b2]/10 dark:bg-accent-cyan/10 text-[#0891b2] dark:text-accent-cyan">
              <FileText size={15} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                CV Abraham Pauta
              </p>
              <p className="hidden text-[11px] text-[#6e6e73] dark:text-[#a1a1a6] sm:block">
                Vista previa del PDF
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={CV_PDF_PATH}
              download="CV-Abraham-Pauta.pdf"
              className="hidden items-center gap-2 rounded-lg border border-[#d2d2d7] dark:border-[#3a3a3c] bg-white dark:bg-[#2c2c2e] px-3 py-1.5 text-xs font-semibold text-[#1d1d1f] dark:text-[#f5f5f7] transition-colors hover:bg-[#f5f5f7] dark:hover:bg-white/10 sm:flex"
            >
              <Download size={13} />
              Descargar
            </a>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#6e6e73] transition-colors hover:bg-[#e8e8ed] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Cerrar CV"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-white dark:bg-[#111111]">
          <object
            data={`${CV_PDF_PATH}#toolbar=0&navpanes=0&view=FitH`}
            type="application/pdf"
            className="h-full w-full border-0 bg-white"
          >
            <div className="flex h-full flex-col items-center justify-center gap-4 rounded-xl bg-white p-6 text-center">
              <FileText size={34} className="text-[#0891b2]" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1d1d1f]">
                  Tu navegador no puede mostrar el PDF dentro del modal.
                </p>
                <p className="max-w-sm text-xs text-[#6e6e73]">
                  Puedes descargarlo desde aquí para abrirlo en tu visor de PDF.
                </p>
              </div>
              <a
                href={CV_PDF_PATH}
                download="CV-Abraham-Pauta.pdf"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0891b2] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0e7490]"
              >
                <Download size={13} />
                Descargar PDF
              </a>
            </div>
          </object>
        </div>
      </div>
    </div>
  );
}
