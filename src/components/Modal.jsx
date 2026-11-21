import { useEffect, useRef } from "react";

export default function Modal({ children, onClose, pending = false, className = "", ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      {...props}
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}
      onClick={(event) => {
        if (pending || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] border-0 bg-white p-0 text-ink shadow-xl backdrop:bg-ink/45 ${className}`}
    >
      {children}
    </dialog>
  );
}
