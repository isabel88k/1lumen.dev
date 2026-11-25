/* eslint-disable react/prop-types -- Props are documented with JSDoc. */
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

/**
 * Native accessible modal <dialog> following modern web platform guidelines.
 * @param {{ open: boolean, title: string, onClose: () => void, maxWidth?: string, children: import("react").ReactNode }} props
 */
export function AdminDialog({ open, title, onClose, maxWidth = "max-w-2xl", children }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }

    const handleClose = () => {
      dialog.returnValue = "";
      onCloseRef.current?.();
    };
    dialog.addEventListener("close", handleClose);

    // Progressive light-dismiss fallback when <dialog closedby="any"> is unsupported (e.g. Safari)
    let cleanupFallback = null;
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (event) => {
        const rect = dialog.getBoundingClientRect();
        return (
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (event) => {
        pressedOutside = isOutside(event);
      };
      const onPointerUp = (event) => {
        if (pressedOutside && isOutside(event)) dialog.close();
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      {...{ closedby: "any" }}
      aria-labelledby={titleId}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] ${maxWidth} flex-col overflow-hidden rounded-3xl border border-lumen-ice bg-white p-0 text-lumen-dark shadow-2xl`}
    >
      <header className="flex shrink-0 items-center justify-between gap-4 border-b border-lumen-ice bg-lumen-snow px-5 py-4 sm:px-6">
        <h1 id={titleId} className="font-display text-lg font-extrabold tracking-tight sm:text-xl">
          {title}
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar ventana"
          className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#738291] bg-white text-lumen-dark transition-colors hover:bg-lumen-ice/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </dialog>
  );
}

/**
 * Destructive action confirmation dialog with initial focus on the safe Cancel action.
 * @param {{ open: boolean, title: string, message: string, confirmLabel?: string, busy?: boolean, onConfirm: () => void, onCancel: () => void }} props
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Eliminar",
  busy = false,
  onConfirm,
  onCancel,
}) {
  return (
    <AdminDialog open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
      <div className="space-y-5 p-5 sm:p-6">
        <p className="text-sm leading-relaxed text-lumen-dark/80">{message}</p>
        <div className="flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={busy}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#738291] bg-white px-4 py-2 text-sm font-semibold text-lumen-dark transition-colors hover:bg-lumen-snow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lumen-dark"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-red-700 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-red-800 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
          >
            {busy ? "Eliminando…" : confirmLabel}
          </button>
        </div>
      </div>
    </AdminDialog>
  );
}
