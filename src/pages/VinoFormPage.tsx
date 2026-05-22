import { useState, useEffect, type FormEvent, type ChangeEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useGql } from '../hooks/useGql'
import { useAuth } from '../context/AuthContext'
import './VinoFormPage.css'

interface VinoForm {
  nombre: string
  precio: string
  precioMercado: string
  precioCaja: string
  descripcion: string
  stock: string
  fotos: string[]
}

const EMPTY: VinoForm = {
  nombre: '',
  precio: '',
  precioMercado: '',
  precioCaja: '',
  descripcion: '',
  stock: '0',
  fotos: [],
}

export default function VinoFormPage() {
  const { id } = useParams<{ id?: string }>()
  const isEditing = Boolean(id && id !== 'nuevo')
  const navigate = useNavigate()
  const { gql } = useGql()
  const { token } = useAuth()
  const API_BASE = (import.meta.env.VITE_API_URL as string).replace('/graphql', '')

  const [form, setForm] = useState<VinoForm>(EMPTY)
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Cargar vino si es edición
  useEffect(() => {
    if (!isEditing) return
    gql<{ vino: VinoForm & { precioMercado?: number; precioCaja?: number; precio: number; stock: number } }>(
      `query($id: String!) { vino(id: $id) { nombre precio precioMercado precioCaja fotos descripcion stock } }`,
      { id }
    )
      .then((data) => {
        const v = data.vino
        setForm({
          nombre: v.nombre,
          precio: String(v.precio),
          precioMercado: v.precioMercado ? String(v.precioMercado) : '',
          precioCaja: v.precioCaja ? String(v.precioCaja) : '',
          descripcion: v.descripcion,
          stock: String(v.stock),
          fotos: (v.fotos as unknown as string[]) ?? [],
        })
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'Error al cargar'))
      .finally(() => setLoading(false))
  }, [id, isEditing, gql])

  function handleChange(e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    const input = e.target
    if (!file) return
    if (form.fotos.length >= 3) return
    setUploading(true)
    setError(null)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch(`${API_BASE}/upload/vino-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      if (!res.ok) throw new Error('Error al subir imagen')
      const data = await res.json()
      setForm((prev) => ({ ...prev, fotos: [...prev.fotos, data.url] }))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al subir imagen')
    } finally {
      setUploading(false)
      input.value = ''
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const input = {
        nombre: form.nombre,
        precio: parseFloat(form.precio),
        precioMercado: form.precioMercado ? parseFloat(form.precioMercado) : null,
        precioCaja: form.precioCaja ? parseFloat(form.precioCaja) : null,
        descripcion: form.descripcion,
        stock: parseInt(form.stock, 10),
        fotos: form.fotos,
      }

      if (isEditing) {
        await gql(
          `mutation($id: String!, $input: UpdateVinoInput!) {
             updateVino(id: $id, updateVinoInput: $input) { id }
           }`,
          { id, input }
        )
      } else {
        await gql(
          `mutation($input: CreateVinoInput!) {
             createVino(createVinoInput: $input) { id }
           }`,
          { input }
        )
      }
      navigate('/admin/vinos')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="vino-form__state">Cargando...</p>

  return (
    <div className="vino-form-page">
      <div className="vino-form-page__header">
        <button className="btn-back" onClick={() => navigate('/admin/vinos')}>← Volver</button>
        <h2 className="vino-form-page__title">{isEditing ? 'Editar vino' : 'Nuevo vino'}</h2>
      </div>

      <form className="vino-form" onSubmit={handleSubmit}>
        {/* Nombre */}
        <div className="vino-form__group">
          <label className="vino-form__label">Nombre *</label>
          <input className="vino-form__input" name="nombre" value={form.nombre} onChange={handleChange} required />
        </div>

        {/* Precios */}
        <div className="vino-form__row">
          <div className="vino-form__group">
            <label className="vino-form__label">Precio unitario *</label>
            <input className="vino-form__input" name="precio" type="number" min="0" value={form.precio} onChange={handleChange} required />
          </div>
          <div className="vino-form__group">
            <label className="vino-form__label">Precio mercado (opcional)</label>
            <input className="vino-form__input" name="precioMercado" type="number" min="0" value={form.precioMercado} onChange={handleChange} />
          </div>
        </div>

        {/* Precio caja */}
        <div className="vino-form__group">
          <label className="vino-form__label">Precio caja 6 unid (opcional)</label>
          <input className="vino-form__input" name="precioCaja" type="number" min="0" value={form.precioCaja} onChange={handleChange} />
        </div>

        {/* Stock */}
        <div className="vino-form__group">
          <label className="vino-form__label">Stock *</label>
          <input className="vino-form__input" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} required />
        </div>

        {/* Descripción */}
        <div className="vino-form__group">
          <label className="vino-form__label">Descripción *</label>
          <textarea className="vino-form__input vino-form__textarea" name="descripcion" value={form.descripcion} onChange={handleChange} rows={4} required />
        </div>

        {/* Imágenes */}
        <div className="vino-form__group">
          <label className="vino-form__label">Imágenes (máx. 3)</label>
          <div className="vino-form__images">
            {form.fotos.map((url, i) => (
              <div key={i} className="vino-form__image-slot">
                <img src={url} alt={`Foto ${i + 1}`} className="vino-form__preview" />
                <button
                  type="button"
                  className="vino-form__image-remove"
                  onClick={() => setForm((p) => ({ ...p, fotos: p.fotos.filter((_, j) => j !== i) }))}
                >×</button>
              </div>
            ))}
            {form.fotos.length < 3 && (
              <label className={`vino-form__upload-btn${uploading ? ' vino-form__upload-btn--loading' : ''}`}>
                {uploading ? 'Subiendo...' : '+ Agregar foto'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </div>
        </div>

        {error && <p className="vino-form__error">{error}</p>}

        <div className="vino-form__actions">
          <button type="button" className="btn-sm" onClick={() => navigate('/admin/vinos')}>Cancelar</button>
          <button type="submit" className="btn-primary" disabled={saving || uploading}>
            {saving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Crear vino'}
          </button>
        </div>
      </form>
    </div>
  )
}
