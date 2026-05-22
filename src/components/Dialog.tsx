import './Dialog.css'

interface DialogProps {
  type?: 'confirm' | 'alert'
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel?: () => void
}

export default function Dialog({
  type = 'confirm',
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = false,
  onConfirm,
  onCancel,
}: DialogProps) {
  return (
    <div className="dialog-overlay" onClick={type === 'alert' ? onConfirm : onCancel}>
      <div className="dialog" onClick={(e) => e.stopPropagation()}>
        <h3 className="dialog__title">{title}</h3>
        <p className="dialog__message">{message}</p>
        <div className="dialog__actions">
          {type === 'confirm' && (
            <button className="dialog__btn dialog__btn--cancel" onClick={onCancel}>
              {cancelLabel}
            </button>
          )}
          <button
            className={`dialog__btn dialog__btn--confirm${danger ? ' dialog__btn--danger' : ''}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
