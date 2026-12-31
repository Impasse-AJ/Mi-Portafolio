import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { PERSONAL_INFO } from '../data.ts';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModalCurriculum({ isOpen, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (isOpen && !element.open) element.showModal();
    if (!isOpen && element.open) element.close();
  }, [isOpen]);

  return (
    <dialog ref={dialog} className="cv" aria-label="Currículum de Abraham Pauta" onClose={onClose}
      onClick={event => event.target === event.currentTarget && onClose()}>
      <div className="cv-bar">
        <strong>CV de {PERSONAL_INFO.name}</strong>
        <a className="button" href={PERSONAL_INFO.cv} download="CV-Abraham-Pauta.pdf">Descargar PDF</a>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Cerrar CV"><X size={22} aria-hidden="true" /></button>
      </div>
      {isOpen && <iframe src={`${PERSONAL_INFO.cv}#view=FitH`} title="Vista previa del CV" />}
    </dialog>
  );
}
