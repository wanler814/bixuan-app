import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

interface AccessibleDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

/**
 * 遵循 Modern Web Guidance `dialog` 指南的原生模态弹窗：
 * - 使用原生 `<dialog>` + `.showModal()`（不冗余添加 role="dialog"、aria-modal 或手写焦点陷阱）
 * - 使用 `closedby="any"` 并对不支持的浏览器（如 Safari）提供指针边界 fallback
 * - `close` 事件里读取并清空 `returnValue` 防止状态残留
 */
export function AccessibleDialog({
  open,
  onClose,
  title,
  children,
}: AccessibleDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // closedby="any" 渐进降级（Safari 等浏览器不支持时采用坐标边界检测）
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      return () => {
        dialog.removeEventListener('close', handleClose);
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="anheng-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div
        className="rounded-[22px] border p-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-paper)',
          borderColor: 'var(--border-warm)',
          color: 'var(--text-ink)',
        }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 id={titleId} className="font-serif-brand text-xl-ui font-semibold">
            {title}
          </h1>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="关闭窗口"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border transition-colors"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-warm)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
