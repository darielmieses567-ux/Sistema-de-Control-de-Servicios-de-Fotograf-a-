import { useCallback, useEffect, useState } from 'react'
import './Catalogos.css'

const configuracion = {
  fotografos: {
    ruta: '/api/fotografia/fotografos', titulo: 'Fotógrafos registrados', singular: 'fotógrafo',
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre', requerido: true, max: 100 },
      { nombre: 'apellido', etiqueta: 'Apellido', requerido: true, max: 100 },
      { nombre: 'especialidad', etiqueta: 'Especialidad', max: 100 },
      { nombre: 'telefono', etiqueta: 'Teléfono', max: 20 },
    ],
    cabeceras: ['ID', 'Fotógrafo', 'Especialidad', 'Teléfono', 'Acciones'],
    valores: (x) => [`${x.nombre} ${x.apellido}`, x.especialidad || '—', x.telefono || '—'],
    nuevo: { nombre: '', apellido: '', especialidad: '', telefono: '' },
    transformar: (datos) => ({
      nombre: datos.nombre.trim(), apellido: datos.apellido.trim(),
      especialidad: datos.especialidad.trim() || null,
      telefono: datos.telefono.trim() || null,
    }),
  },
  paquetes: {
    ruta: '/api/fotografia/paquetes', titulo: 'Paquetes fotográficos', singular: 'paquete',
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre', requerido: true, max: 100 },
      { nombre: 'descripcion', etiqueta: 'Descripción', max: 300 },
      { nombre: 'precio', etiqueta: 'Precio (RD$)', requerido: true, tipo: 'number', min: 0.01, step: 0.01 },
      { nombre: 'cantidadFotos', etiqueta: 'Cantidad de fotos', requerido: true, tipo: 'number', min: 1, step: 1 },
    ],
    cabeceras: ['ID', 'Paquete', 'Descripción', 'Precio', 'Fotos', 'Acciones'],
    valores: (x) => [x.nombre, x.descripcion || '—',
      Number(x.precio).toLocaleString('es-DO', { style: 'currency', currency: 'DOP' }), x.cantidadFotos],
    nuevo: { nombre: '', descripcion: '', precio: '', cantidadFotos: '' },
    transformar: (datos) => ({
      nombre: datos.nombre.trim(), descripcion: datos.descripcion.trim() || null,
      precio: Number(datos.precio), cantidadFotos: Number(datos.cantidadFotos),
    }),
  },
}

async function obtenerError(respuesta) {
  const datos = await respuesta.json().catch(() => null)
  if (datos?.mensaje) return datos.mensaje
  if (datos?.errors) return Object.values(datos.errors).flat().join(' ')
  return datos?.title || `La API respondió con HTTP ${respuesta.status}.`
}

function Catalogo({ tipo }) {
  const config = configuracion[tipo]
  const [registros, setRegistros] = useState([])
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [editandoId, setEditandoId] = useState(null)
  const [formulario, setFormulario] = useState({ ...config.nuevo })

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const respuesta = await fetch(config.ruta)
      if (!respuesta.ok) throw new Error(await obtenerError(respuesta))
      const datos = await respuesta.json()
      if (!Array.isArray(datos)) throw new Error('La respuesta no contiene una lista.')
      setRegistros(datos)
    } catch (fallo) {
      setError(`No se pudieron consultar los ${tipo}: ${fallo.message}`)
    } finally {
      setCargando(false)
    }
  }, [config.ruta, tipo])

  useEffect(() => { cargar() }, [cargar])

  function nuevo() {
    setFormulario({ ...config.nuevo })
    setEditandoId(null)
    setMostrar(true)
    setError('')
    setAviso('')
  }

  function editar(registro) {
    const datos = Object.fromEntries(config.campos.map(({ nombre }) => [nombre, String(registro[nombre] ?? '')]))
    setFormulario(datos)
    setEditandoId(registro.id)
    setMostrar(true)
    setError('')
    setAviso('')
  }

  async function guardar(evento) {
    evento.preventDefault()
    setProcesando(true)
    setError('')
    setAviso('')
    try {
      const editando = editandoId != null
      const respuesta = await fetch(editando ? `${config.ruta}/${editandoId}` : config.ruta, {
        method: editando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config.transformar(formulario)),
      })
      if (!respuesta.ok) throw new Error(await obtenerError(respuesta))
      setMostrar(false)
      setEditandoId(null)
      setAviso(`Se ${editando ? 'actualizó' : 'registró'} el ${config.singular} correctamente.`)
      await cargar()
    } catch (fallo) {
      setError(`No se pudo guardar: ${fallo.message}`)
    } finally {
      setProcesando(false)
    }
  }

  async function eliminar(registro) {
    if (!window.confirm(`¿Eliminar el ${config.singular} #${registro.id}? Esta acción no se puede deshacer.`)) return
    setProcesando(true)
    setError('')
    setAviso('')
    try {
      const respuesta = await fetch(`${config.ruta}/${registro.id}`, { method: 'DELETE' })
      if (!respuesta.ok) throw new Error(await obtenerError(respuesta))
      setAviso(`Se eliminó el ${config.singular} correctamente.`)
      await cargar()
    } catch (fallo) {
      setError(`No se pudo eliminar: ${fallo.message}`)
    } finally {
      setProcesando(false)
    }
  }

  async function cotizar(paquete) {
    const entrada = window.prompt('Porcentaje de descuento entre 0 y 100:', '0')
    if (entrada == null) return
    if (!entrada.trim()) { setError('Indica un descuento entre 0 y 100.'); return }
    const descuento = Number(entrada)
    if (!Number.isFinite(descuento) || descuento < 0 || descuento > 100) {
      setError('El porcentaje de descuento debe estar entre 0 y 100.'); return
    }
    setError('')
    try {
      const respuesta = await fetch(`${config.ruta}/${paquete.id}/cotizacion?descuento=${descuento}`)
      if (!respuesta.ok) throw new Error(await obtenerError(respuesta))
      const datos = await respuesta.json()
      setAviso(`Cotización de «${paquete.nombre}»: ${Number(datos.precioFinal).toLocaleString('es-DO', { style: 'currency', currency: 'DOP' })} (descuento: ${descuento} %).`)
    } catch (fallo) {
      setError(`No se pudo calcular la cotización: ${fallo.message}`)
    }
  }

  const filtrados = registros.filter((x) =>
    JSON.stringify(x).toLowerCase().includes(busqueda.toLowerCase()))

  return (
    <section className="panel catalogo-panel">
      <div className="panel-encabezado catalogo-cabecera">
        <div><h2>{config.titulo}</h2><p>Consulta y administra información real de SQL Server.</p></div>
        <button type="button" className="boton-primario" onClick={nuevo}>+ Nuevo {config.singular}</button>
      </div>
      <div className="catalogo-herramientas">
        <input aria-label={`Buscar ${tipo}`} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar en los registros..." />
        <button type="button" className="catalogo-secundario" onClick={cargar} disabled={cargando}>↻ Actualizar</button>
      </div>
      {error && <div className="mensaje mensaje-error catalogo-mensaje" role="alert">{error}</div>}
      {aviso && <div className="mensaje mensaje-exito catalogo-mensaje" role="status">{aviso}</div>}
      {mostrar && (
        <form className="catalogo-formulario" onSubmit={guardar}>
          <div className="catalogo-cabecera-formulario">
            <h3>{editandoId == null ? `Registrar ${config.singular}` : `Editar ${config.singular}`}</h3>
            <button type="button" className="catalogo-secundario" onClick={() => setMostrar(false)}>Cancelar</button>
          </div>
          <div className="catalogo-campos">
            {config.campos.map((campo) => (
              <label key={campo.nombre}>
                {campo.etiqueta}{campo.requerido ? ' *' : ''}
                <input type={campo.tipo || 'text'} required={!!campo.requerido} maxLength={campo.max}
                  min={campo.min} step={campo.step} value={formulario[campo.nombre] ?? ''}
                  onChange={(e) => setFormulario((antes) => ({ ...antes, [campo.nombre]: e.target.value }))}/>
              </label>
            ))}
          </div>
          <button type="submit" className="boton-primario" disabled={procesando}>{procesando ? 'Guardando...' : 'Guardar'}</button>
        </form>
      )}
      {cargando ? (
        <div className="estado-vacio"><p>Consultando la API...</p></div>
      ) : filtrados.length === 0 ? (
        <div className="estado-vacio"><h3>No hay registros para mostrar</h3><p>Agrega uno nuevo o cambia la búsqueda.</p></div>
      ) : (
        <div className="tabla-contenedor"><table>
          <thead><tr>{config.cabeceras.map((cabecera) => <th key={cabecera}>{cabecera}</th>)}</tr></thead>
          <tbody>{filtrados.map((registro) => (
            <tr key={registro.id}>
              <td className="identificador">#{registro.id}</td>
              {config.valores(registro).map((valor, indice) => <td key={indice}>{valor}</td>)}
              <td><div className="catalogo-acciones">
                <button type="button" className="catalogo-secundario" onClick={() => editar(registro)} disabled={procesando}>Editar</button>
                {tipo === 'paquetes' && <button type="button" className="catalogo-secundario" onClick={() => cotizar(registro)}>Cotizar</button>}
                <button type="button" className="catalogo-peligro" onClick={() => eliminar(registro)} disabled={procesando}>Eliminar</button>
              </div></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
      <div className="catalogo-pie">{filtrados.length} de {registros.length} registros</div>
    </section>
  )
}

export function Fotografos() { return <Catalogo tipo="fotografos" /> }
export function Paquetes() { return <Catalogo tipo="paquetes" /> }
