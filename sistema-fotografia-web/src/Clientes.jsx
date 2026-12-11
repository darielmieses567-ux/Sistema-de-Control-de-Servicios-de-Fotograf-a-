import { useCallback, useEffect, useState } from 'react'
import './Clientes.css'

const ruta = '/api/fotografia/clientes'
const formularioVacio = { nombre: '', apellido: '', telefono: '', correo: '' }

async function leerRespuestaError(respuesta) {
  const datos = await respuesta.json().catch(() => null)
  if (datos?.mensaje) return datos.mensaje
  if (datos?.title) return datos.title
  if (datos?.errors) return Object.values(datos.errors).flat().join(' ')
  return `Error del servidor (${respuesta.status}).`
}

export default function Clientes({ onChange }) {
  const [clientes, setClientes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [formulario, setFormulario] = useState(formularioVacio)
  const [busqueda, setBusqueda] = useState('')
  const [mostrarArchivados, setMostrarArchivados] = useState(false)

  const cargarClientes = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const respuesta = await fetch(ruta)
      if (!respuesta.ok) throw new Error(await leerRespuestaError(respuesta))
      const datos = await respuesta.json()
      if (!Array.isArray(datos)) throw new Error('No se pudo leer la lista de clientes.')
      setClientes(datos)
      onChange?.()
    } catch (e) {
      setError(`No se pudieron consultar los clientes: ${e.message}`)
    } finally {
      setCargando(false)
    }
  }, [onChange])

  useEffect(() => { cargarClientes() }, [cargarClientes])

  function nuevoCliente() {
    setEditandoId(null)
    setFormulario({ ...formularioVacio })
    setMostrarFormulario(true)
    setError('')
    setAviso('')
  }

  function editarCliente(cliente) {
    setEditandoId(cliente.id)
    setFormulario({
      nombre: cliente.nombre ?? '', apellido: cliente.apellido ?? '',
      telefono: cliente.telefono ?? '', correo: cliente.correo ?? '',
    })
    setMostrarFormulario(true)
    setError('')
    setAviso('')
  }

  async function guardarCliente(evento) {
    evento.preventDefault()
    setError('')
    setAviso('')
    if (!formulario.correo.trim() && !formulario.telefono.trim()) {
      setError('Escribe un teléfono o un correo electrónico.'); return
    }
    setProcesando(true)
    try {
      const editando = editandoId != null
      const respuesta = await fetch(editando ? `${ruta}/${editandoId}` : ruta, {
        method: editando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formulario.nombre.trim(),
          apellido: formulario.apellido.trim(),
          telefono: formulario.telefono.trim() || null,
          correo: formulario.correo.trim() || null,
        }),
      })
      if (!respuesta.ok) throw new Error(await leerRespuestaError(respuesta))
      setAviso(editando ? 'Cliente actualizado correctamente.' : 'Cliente registrado correctamente.')
      setMostrarFormulario(false)
      setEditandoId(null)
      await cargarClientes()
    } catch (e) {
      setError(`No se pudo guardar el cliente: ${e.message}`)
    } finally {
      setProcesando(false)
    }
  }

  async function eliminarCliente(cliente) {
    if (!window.confirm(`¿Archivar a ${cliente.nombre} ${cliente.apellido}? Se ocultará de los clientes activos, pero sus sesiones y pagos se conservarán.`)) return
    setProcesando(true)
    setError('')
    setAviso('')
    try {
      const respuesta = await fetch(`${ruta}/${cliente.id}`, { method: 'DELETE' })
      if (!respuesta.ok) throw new Error(await leerRespuestaError(respuesta))
      setAviso('Cliente archivado correctamente. Sus sesiones y pagos se conservaron.')
      await cargarClientes()
    } catch (e) {
      setError(`No se pudo archivar el cliente: ${e.message}`)
    } finally {
      setProcesando(false)
    }
  }

  async function restaurarCliente(cliente) {
    if (!window.confirm(`¿Restaurar a ${cliente.nombre} ${cliente.apellido} a la lista de clientes activos?`)) return
    setProcesando(true)
    setError('')
    setAviso('')
    try {
      const respuesta = await fetch(`${ruta}/${cliente.id}/restaurar`, { method: 'PUT' })
      if (!respuesta.ok) throw new Error(await leerRespuestaError(respuesta))
      setAviso('Cliente restaurado correctamente.')
      await cargarClientes()
    } catch (e) {
      setError(`No se pudo restaurar el cliente: ${e.message}`)
    } finally {
      setProcesando(false)
    }
  }

  const filtrados = clientes.filter((c) => Boolean(c.archivado) === mostrarArchivados &&
    [c.nombre, c.apellido, c.telefono, c.correo].join(' ').toLowerCase().includes(busqueda.toLowerCase()))

  return (
    <section className="panel clientes-panel">
      <div className="panel-encabezado clientes-cabecera">
        <div><h2>Clientes registrados</h2><p>Consulta, registra y administra tus clientes.</p></div>
        <button type="button" className="boton-primario" onClick={nuevoCliente}>+ Nuevo cliente</button>
      </div>
      <div className="clientes-herramientas">
        <input aria-label="Buscar clientes" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por nombre, teléfono o correo..." />
        <button type="button" className="clientes-boton-secundario" onClick={cargarClientes} disabled={cargando}>↻ Actualizar</button>
        <button type="button" className="clientes-boton-secundario" onClick={() => setMostrarArchivados((antes) => !antes)}>{mostrarArchivados ? 'Ver clientes activos' : 'Ver archivados'}</button>
      </div>
      {error && <div className="mensaje mensaje-error clientes-mensaje" role="alert">{error}</div>}
      {aviso && <div className="mensaje mensaje-exito clientes-mensaje" role="status">{aviso}</div>}
      {mostrarFormulario && (
        <form onSubmit={guardarCliente} className="clientes-formulario">
          <div className="clientes-formulario-titulo">
            <h3>{editandoId == null ? 'Registrar nuevo cliente' : 'Editar cliente'}</h3>
            <button type="button" className="clientes-boton-secundario" onClick={() => setMostrarFormulario(false)}>Cancelar</button>
          </div>
          <div className="clientes-campos">
            {[
              { campo: 'nombre', etiqueta: 'Nombre *', requerido: true, max: 100 },
              { campo: 'apellido', etiqueta: 'Apellido *', requerido: true, max: 100 },
              { campo: 'telefono', etiqueta: 'Teléfono', requerido: false, max: 20 },
              { campo: 'correo', etiqueta: 'Correo electrónico', requerido: false, max: 150 },
            ].map((item) => (
              <label key={item.campo}>
                {item.etiqueta}
                <input
                  type={item.campo === 'correo' ? 'email' : 'text'}
                  required={item.requerido}
                  maxLength={item.max}
                  value={formulario[item.campo]}
                  onChange={(e) => setFormulario((antes) => ({ ...antes, [item.campo]: e.target.value }))}
                />
              </label>
            ))}
          </div>
          <p className="clientes-ayuda">* Obligatorio. También debes escribir al menos un teléfono o correo.</p>
          <button type="submit" className="boton-primario" disabled={procesando}>{procesando ? 'Guardando...' : 'Guardar cliente'}</button>
        </form>
      )}
      {cargando ? (
        <div className="estado-vacio"><p>Cargando clientes...</p></div>
      ) : filtrados.length === 0 ? (
        <div className="estado-vacio"><h3>No se encontraron clientes</h3><p>Registra uno nuevo o cambia el texto de búsqueda.</p></div>
      ) : (
        <div className="tabla-contenedor">
          <table>
            <thead><tr><th>ID</th><th>Nombre</th><th>Teléfono</th><th>Correo</th><th>Acciones</th></tr></thead>
            <tbody>
              {filtrados.map((cliente) => (
                <tr key={cliente.id}>
                  <td className="identificador">#{cliente.id}</td>
                  <td>{cliente.nombre} {cliente.apellido}</td>
                  <td>{cliente.telefono || '—'}</td>
                  <td>{cliente.correo || '—'}</td>
                  <td className="clientes-acciones">
                    {cliente.archivado ? (
                      <button type="button" className="clientes-boton-secundario" onClick={() => restaurarCliente(cliente)} disabled={procesando}>Restaurar</button>
                    ) : (
                      <>
                        <button type="button" className="clientes-boton-secundario" onClick={() => editarCliente(cliente)} disabled={procesando}>Editar</button>
                        <button type="button" className="clientes-boton-peligro" onClick={() => eliminarCliente(cliente)} disabled={procesando}>Archivar</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="clientes-pie">{!cargando && !error ? `${filtrados.length} de ${clientes.length} clientes` : 'Consulta a la API'}</div>
    </section>
  )
}
