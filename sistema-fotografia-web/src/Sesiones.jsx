import { useCallback, useEffect, useState } from 'react'
import { apiJson, cuerpoJson, fechaVisible, moneda, nombrePersona } from './apiFotografia.js'
import './Operaciones.css'

const nuevaSesion = {
  clienteId: '', fotografoId: '', paqueteId: '', fechaSesion: '',
  lugar: '', duracionMinutos: '60',
}

export default function Sesiones() {
  const [sesiones, setSesiones] = useState([])
  const [clientes, setClientes] = useState([])
  const [fotografos, setFotografos] = useState([])
  const [paquetes, setPaquetes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [mostrarNuevo, setMostrarNuevo] = useState(false)
  const [formulario, setFormulario] = useState({ ...nuevaSesion })
  const [editandoFecha, setEditandoFecha] = useState(null)
  const [nuevaFecha, setNuevaFecha] = useState('')
  const [editandoEntrega, setEditandoEntrega] = useState(null)
  const [fechaEntrega, setFechaEntrega] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const [listaSesiones, listaClientes, listaFotografos, listaPaquetes] = await Promise.all([
        apiJson('/api/fotografia/sesiones'),
        apiJson('/api/fotografia/clientes'),
        apiJson('/api/fotografia/fotografos'),
        apiJson('/api/fotografia/paquetes'),
      ])
      if (![listaSesiones, listaClientes, listaFotografos, listaPaquetes].every(Array.isArray))
        throw new Error('La API no devolvió las listas esperadas.')
      setSesiones(listaSesiones)
      setClientes(listaClientes)
      setFotografos(listaFotografos)
      setPaquetes(listaPaquetes)
    } catch (fallo) { setError(fallo.message) }
    finally { setCargando(false) }
  }, [])

  useEffect(() => { cargar() }, [cargar])

  function cambiar(campo, valor) { setFormulario((antes) => ({ ...antes, [campo]: valor })) }

  async function registrar(evento) {
    evento.preventDefault()
    setError(''); setAviso('')
    if (!formulario.clienteId || !formulario.fotografoId || !formulario.paqueteId || !formulario.fechaSesion) {
      setError('Completa cliente, fotógrafo, paquete y fecha.'); return
    }
    if (new Date(formulario.fechaSesion) <= new Date()) {
      setError('La sesión debe programarse para una fecha futura.'); return
    }
    setProcesando(true)
    try {
      await apiJson('/api/fotografia/sesiones', {
        method: 'POST', ...cuerpoJson({
          clienteId: Number(formulario.clienteId),
          fotografoId: Number(formulario.fotografoId),
          paqueteId: Number(formulario.paqueteId),
          // El backend actual usa DateTime local (sin offset).
          fechaSesion: formulario.fechaSesion,
          lugar: formulario.lugar.trim() || null,
          duracionMinutos: Number(formulario.duracionMinutos),
        }),
      })
      setMostrarNuevo(false)
      setFormulario({ ...nuevaSesion })
      setAviso('Sesión registrada correctamente.')
      await cargar()
    } catch (fallo) { setError(fallo.message) }
    finally { setProcesando(false) }
  }

  async function cancelar(id) {
    if (!window.confirm(`¿Cancelar la sesión #${id}? La sesión se conservará en el historial.`)) return
    setError(''); setAviso(''); setProcesando(true)
    try {
      await apiJson(`/api/fotografia/sesiones/${id}/cancelar`, { method: 'PUT' })
      setAviso(`La sesión #${id} quedó cancelada.`)
      await cargar()
    } catch (fallo) { setError(fallo.message) }
    finally { setProcesando(false) }
  }

  async function reprogramar(evento) {
    evento.preventDefault()
    if (!nuevaFecha || new Date(nuevaFecha) <= new Date()) { setError('La fecha debe ser futura.'); return }
    setError(''); setAviso(''); setProcesando(true)
    try {
      // FromBody DateTime espera una cadena JSON, no un objeto.
      await apiJson(`/api/fotografia/sesiones/${editandoFecha}/reprogramar`, {
        method: 'PUT', ...cuerpoJson(nuevaFecha),
      })
      setAviso(`La sesión #${editandoFecha} se reprogramó.`)
      setEditandoFecha(null); setNuevaFecha('')
      await cargar()
    } catch (fallo) { setError(fallo.message) }
    finally { setProcesando(false) }
  }

  async function programarEntrega(evento) {
    evento.preventDefault()
    if (!fechaEntrega) { setError('Selecciona la fecha estimada de entrega.'); return }
    setError(''); setAviso(''); setProcesando(true)
    try {
      await apiJson(`/api/fotografia/entregas/sesion/${editandoEntrega}/programar`, {
        method: 'PUT', ...cuerpoJson(fechaEntrega),
      })
      setAviso(`Fecha de entrega de la sesión #${editandoEntrega} registrada.`)
      setEditandoEntrega(null); setFechaEntrega('')
      await cargar()
    } catch (fallo) { setError(fallo.message) }
    finally { setProcesando(false) }
  }

  return <section className="panel op-panel">
    <div className="panel-encabezado op-encabezado">
      <div><h2>Sesiones fotográficas</h2><p>Agenda, reprograma y cancela sesiones con datos reales.</p></div>
      <button type="button" className="boton-primario" onClick={() => { setMostrarNuevo((v) => !v); setError('') }}>
        {mostrarNuevo ? 'Cerrar formulario' : '+ Nueva sesión'}
      </button>
    </div>
    <div className="op-herramientas"><button className="op-btn" type="button" onClick={cargar} disabled={cargando}>↻ Actualizar</button></div>
    {error && <div role="alert" className="mensaje mensaje-error op-mensaje">{error}</div>}
    {aviso && <div role="status" className="mensaje mensaje-exito op-mensaje">{aviso}</div>}
    {mostrarNuevo && <form onSubmit={registrar} className="op-formulario">
      <h3>Registrar una sesión</h3>
      <div className="op-campos">
        <label>Cliente *<select required value={formulario.clienteId} onChange={(e) => cambiar('clienteId', e.target.value)}>
          <option value="">Seleccionar cliente</option>{clientes.filter((x) => !x.archivado).map((x) => <option key={x.id} value={x.id}>{x.nombre} {x.apellido}</option>)}
        </select></label>
        <label>Fotógrafo *<select required value={formulario.fotografoId} onChange={(e) => cambiar('fotografoId', e.target.value)}>
          <option value="">Seleccionar fotógrafo</option>{fotografos.map((x) => <option key={x.id} value={x.id}>{x.nombre} {x.apellido}</option>)}
        </select></label>
        <label>Paquete *<select required value={formulario.paqueteId} onChange={(e) => cambiar('paqueteId', e.target.value)}>
          <option value="">Seleccionar paquete</option>{paquetes.map((x) => <option key={x.id} value={x.id}>{x.nombre} — {moneda(x.precio)}</option>)}
        </select></label>
        <label>Fecha y hora *<input type="datetime-local" required value={formulario.fechaSesion} onChange={(e) => cambiar('fechaSesion', e.target.value)}/></label>
        <label>Lugar<input maxLength={200} value={formulario.lugar} onChange={(e) => cambiar('lugar', e.target.value)} placeholder="Estudio, exterior..." /></label>
        <label>Duración (minutos) *<input type="number" min="1" required value={formulario.duracionMinutos} onChange={(e) => cambiar('duracionMinutos', e.target.value)} /></label>
      </div>
      <button className="boton-primario" type="submit" disabled={procesando || !clientes.length || !fotografos.length || !paquetes.length}>
        {procesando ? 'Guardando...' : 'Registrar sesión'}
      </button>
      {(!clientes.length || !fotografos.length || !paquetes.length) && <p>Debes tener al menos un cliente, fotógrafo y paquete registrados.</p>}
    </form>}
    {editandoFecha != null && <form onSubmit={reprogramar} className="op-formulario">
      <h3>Reprogramar sesión #{editandoFecha}</h3><div className="op-campos"><label>Nueva fecha y hora *
        <input type="datetime-local" required value={nuevaFecha} onChange={(e) => setNuevaFecha(e.target.value)}/>
      </label></div>
      <div className="op-acciones"><button className="boton-primario" type="submit" disabled={procesando}>Guardar nueva fecha</button>
        <button type="button" className="op-btn" onClick={() => setEditandoFecha(null)}>Cerrar</button></div>
    </form>}
    {editandoEntrega != null && <form onSubmit={programarEntrega} className="op-formulario">
      <h3>Programar entrega de sesión #{editandoEntrega}</h3><div className="op-campos"><label>Fecha estimada *
        <input type="datetime-local" required value={fechaEntrega} onChange={(e) => setFechaEntrega(e.target.value)}/>
      </label></div>
      <div className="op-acciones"><button className="boton-primario" type="submit" disabled={procesando}>Guardar entrega</button>
        <button type="button" className="op-btn" onClick={() => setEditandoEntrega(null)}>Cerrar</button></div>
    </form>}
    {cargando ? <div className="estado-vacio">Consultando sesiones...</div> : sesiones.length === 0 ?
      <div className="estado-vacio">No hay sesiones registradas. Puedes crear una nueva.</div> :
      <div className="tabla-contenedor"><table><thead><tr>
        <th>ID</th><th>Cliente</th><th>Fotógrafo</th><th>Paquete</th><th>Fecha</th><th>Estado</th><th>Saldo</th><th>Acciones</th>
      </tr></thead><tbody>{sesiones.map((s) => <tr key={s.id}>
        <td className="identificador">#{s.id}</td>
        <td>{nombrePersona(clientes, s.clienteId, 'Cliente')}</td>
        <td>{nombrePersona(fotografos, s.fotografoId, 'Fotógrafo')}</td>
        <td>{paquetes.find((p) => p.id === s.paqueteId)?.nombre || `Paquete #${s.paqueteId}`}</td>
        <td>{fechaVisible(s.fechaSesion)}</td><td>
  <div>{s.estado}</div>

  <small style={{
    display: 'block',
    marginTop: 5,
    fontWeight: 600,
    color:
      Number(s.precioAcordado) > 0 &&
      Number(s.montoPagado) >= Number(s.precioAcordado)
        ? '#0f766e'
        : '#64748b'
  }}>
    {Number(s.precioAcordado) > 0 &&
    Number(s.montoPagado) >= Number(s.precioAcordado)
      ? 'Pago: Pagada'
      : Number(s.montoPagado) > 0
        ? 'Pago: Abono parcial'
        : 'Pago: Sin pagar'}
  </small>
</td>
        <td>{moneda(Math.max(0, Number(s.precioAcordado) - Number(s.montoPagado)))}</td>
        <td><div className="op-acciones">
          <button className="op-btn" type="button" disabled={procesando || s.estado === 'Cancelada'} onClick={() => { setEditandoFecha(s.id); setEditandoEntrega(null); setNuevaFecha('') }}>Reprogramar</button>
          <button className="op-btn" type="button" disabled={procesando || s.estado === 'Cancelada' || s.entregado} onClick={() => { setEditandoEntrega(s.id); setEditandoFecha(null); setFechaEntrega('') }}>Entrega</button>
          <button className="op-peligro" type="button" disabled={procesando || s.estado === 'Cancelada' || s.entregado} onClick={() => cancelar(s.id)}>Cancelar</button>
        </div></td>
      </tr>)}</tbody></table></div>}
    <div className="op-pie">{sesiones.length} sesión(es) registradas.</div>
  </section>
}
