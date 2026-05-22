import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useGql } from '../hooks/useGql'
import PageLoader from '../components/PageLoader'
import Spinner from '../components/Spinner'
import Dialog from '../components/Dialog'
import './VinosPage.css'

interface Vino {
  id: string
  nombre: string
  descripcion?: string
  precio: number
  precioMercado?: number
  precioCaja?: number
  fotos?: string[]
  stock: number
  isActive: boolean
}

interface DialogState {
  title: string
  message: string
}

function formatClp(n: number) {
  return '$' + Math.round(n).toLocaleString('es-CL')
}

const PAGE_SIZE = 10

export default function VinosPage() {
  const { gql } = useGql()
  const [vinos, setVinos] = useState<Vino[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const fetchVinos = useCallback(async () => {
    try {
      const data = await gql<{ vinosAdmin: Vino[] }>(
        `query { vinosAdmin(includeInactive: true) { id nombre descripcion precio precioMercado precioCaja fotos stock isActive } }`
      )
      setVinos(data.vinosAdmin)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al cargar vinos')
    } finally {
      setLoading(false)
    }
  }, [gql])

  useEffect(() => { fetchVinos() }, [fetchVinos])

  async function handleToggle(id: string) {
    setToggling(id)
    try {
      await gql(`mutation { toggleVinoActive(id: "${id}") { id isActive } }`)
      setVinos((prev) =>
        prev.map((v) => (v.id === id ? { ...v, isActive: !v.isActive } : v))
      )
    } finally {
      setToggling(null)
    }
  }

  function handleDelete(id: string, nombre: string) {
    setPendingDeleteId(id)
    setDialog({
      title: 'Eliminar vino',
      message: `Esta accion eliminara "${nombre}" de forma permanente. No se puede deshacer.`,
    })
  }

  async function confirmDelete() {
    if (!pendingDeleteId) return
    const id = pendingDeleteId
    setDialog(null)
    setPendingDeleteId(null)
    setDeleting(id)
    try {
      await gql(`mutation { removeVino(id: "${id}") { id } }`)
      setVinos((prev) => prev.filter((v) => v.id !== id))
    } catch (e: unknown) {
      setDialog({ title: 'Error', message: e instanceof Error ? e.message : 'No se pudo eliminar el vino' })
    } finally {
      setDeleting(null)
    }
  }

  const totalPages = Math.ceil(vinos.length / PAGE_SIZE)
  const paginated = vinos.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  if (loading) return <PageLoader />

  return (
    <div className="vinos-admin">
      {deleting && <Spinner fullscreen />}

      {dialog && pendingDeleteId && (
        <Dialog
          type="confirm"
          title={dialog.title}
          message={dialog.message}
          confirmLabel="Eliminar"
          danger
          onConfirm={confirmDelete}
          onCancel={() => { setDialog(null); setPendingDeleteId(null) }}
        />
      )}

      {dialog && !pendingDeleteId && (
        <Dialog
          type="alert"
          title={dialog.title}
          message={dialog.message}
          confirmLabel="Cerrar"
          onConfirm={() => setDialog(null)}
        />
      )}

      <div className="vinos-admin__header">
        <h2 className="vinos-admin__title">Vinos</h2>
      </div>

      {error && <p className="vinos-admin__state vinos-admin__state--error">{error}</p>}

      <div className="vinos-grid">
        {paginated.map((v) => (
          <article
            key={v.id}
            className={`vino-card-admin${!v.isActive ? ' vino-card-admin--inactive' : ''}`}
          >
            <div className="vino-card-admin__img-wrap">
              {v.fotos?.[0]
                ? <img src={v.fotos[0]} alt={v.nombre} className="vino-card-admin__img" />
                : <div className="vino-card-admin__no-img">Sin imagen</div>
              }
              {!v.isActive && <span className="vino-card-admin__badge-off">Inactivo</span>}
              {v.stock === 0 && v.isActive && <span className="vino-card-admin__badge-stock">Agotado</span>}
              <div className="vino-card-admin__actions-overlay">
                <Link to={`/admin/vinos/${v.id}`} className="vino-card-admin__action-btn">Editar</Link>
                <button
                  className="vino-card-admin__action-btn vino-card-admin__action-btn--danger"
                  onClick={(e) => { e.stopPropagation(); handleDelete(v.id, v.nombre) }}
                  disabled={deleting === v.id}
                >
                  Eliminar
                </button>
              </div>
            </div>

            <div className="vino-card-admin__body">
              <h3 className="vino-card-admin__nombre">{v.nombre}</h3>
              {v.descripcion && <p className="vino-card-admin__desc">{v.descripcion}</p>}
              <div className="vino-card-admin__precios">
                <div className="vino-card-admin__precio-row">
                  <span className="vino-card-admin__precio-label">Unidad</span>
                  <div className="vino-card-admin__precio-values">
                    <span className="vino-card-admin__precio">{formatClp(v.precio)}</span>
                    {v.precioMercado && v.precioMercado > v.precio && (
                      <span className="vino-card-admin__precio-tachado">{formatClp(v.precioMercado)}</span>
                    )}
                  </div>
                </div>
                {v.precioCaja && (
                  <div className="vino-card-admin__precio-row vino-card-admin__precio-row--caja">
                    <span className="vino-card-admin__precio-label">Caja 6 unid</span>
                    <span className="vino-card-admin__precio vino-card-admin__precio--caja">{formatClp(v.precioCaja)}</span>
                  </div>
                )}
                <div className="vino-card-admin__stock">Stock: {v.stock}</div>
              </div>
            </div>

            <div className="vino-card-admin__footer">
              <div className="vino-card-admin__footer-actions">
                <Link to={`/admin/vinos/${v.id}`} className="vino-card-admin__foot-btn">Editar</Link>
                <button
                  className="vino-card-admin__foot-btn vino-card-admin__foot-btn--danger"
                  onClick={() => handleDelete(v.id, v.nombre)}
                  disabled={deleting === v.id}
                >
                  Eliminar
                </button>
              </div>
              <div className="vino-card-admin__toggle-row">
                <span className="vino-card-admin__toggle-label">{v.isActive ? 'Activo' : 'Inactivo'}</span>
                <button
                  className={`toggle-switch${v.isActive ? ' toggle-switch--on' : ''}`}
                  onClick={() => handleToggle(v.id)}
                  disabled={toggling === v.id}
                  aria-label={v.isActive ? 'Desactivar' : 'Activar'}
                >
                  <span className="toggle-switch__thumb" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="vinos-pagination">
          <button
            className="vinos-pagination__btn"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Anterior
          </button>
          <span className="vinos-pagination__info">{page} / {totalPages}</span>
          <button
            className="vinos-pagination__btn"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Siguiente
          </button>
        </div>
      )}

      <Link to="/admin/vinos/nuevo" className="vino-fab" aria-label="Nuevo vino">
        <span className="vino-fab__icon">+</span>
        <span className="vino-fab__label">Nuevo Vino</span>
      </Link>
    </div>
  )
}
