import { useCallback, useEffect, useState } from 'react'
import { apiJson, cuerpoJson, fechaVisible, moneda, nombrePersona } from './apiFotografia.js'
import './Operaciones.css'

const nuevoPago = { monto: '', metodoPago: 'Efectivo', observacion: '' }

export default function Pagos() {
  const [sesiones, setSesiones] = useState([])
  const [clientes, setClientes] = useState([])
  const [seleccion, setSeleccion] = useState('')
  const [pagos, setPagos] = useState([])
  const [saldo, setSaldo] = useState(null)
  const [formulario, setFormulario] = useState({ ...nuevoPago })
  const [cargando, setCargando] = useState(true)
  const [procesando, setProcesando] = useState(false)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')

  const cargarCatalogos = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const [lista, personas] = await Promise.all([
        apiJson('/api/fotografia/sesiones'), apiJson('/api/fotografia/clientes'),
      ])
      if (!Array.isArray(lista) || !Array.isArray(personas)) throw new Error('Respuesta de la API inesperada.')
      setSesiones(lista)
      setClientes(personas)
      setSeleccion((antes) => lista.some((s) => String(s.id) === antes) ? antes : String(lista[0]?.id ?? ''))
    } catch (fallo) { setError(fallo.message) }
    finally { setCargando(false) }
  }, [])

  const cargarPagos = useCallback(async (sesionId) => {
    if (!sesionId) { setPagos([]); setSaldo(null); return }
    setCargando(true)
    setError('')
    try {
      const [lista, datoSaldo] = await Promise.all([
        apiJson(`/api/fotografia/pagos/sesion/${sesionId}`),
        apiJson(`/api/fotografia/pagos/sesion/${sesionId}/saldo`),
      ])
      if (!Array.isArray(lista)) throw new Error('La API no devolvió pagos válidos.')
      setPagos(lista)
      setSaldo(datoSaldo.saldoPendiente)
    } catch (fallo) { setError(fallo.message); setSaldo(null) }
    finally { setCargando(false) }
  }, [])

  useEffect(() => { cargarCatalogos() }, [cargarCatalogos])
  useEffect(() => { cargarPagos(seleccion) }, [seleccion, cargarPagos])

  async function guardar(evento) {
    evento.preventDefault()
    setError(''); setAviso('')
    const monto = Number(formulario.monto)
    if (!seleccion || !Number.isFinite(monto) || monto <= 0) { setError('Selecciona una sesión e introduce un monto positivo.'); return }
    if (saldo != null && monto > Number(saldo)) { setError(`El pago no puede superar el saldo de ${moneda(saldo)}.`); return }
    setProcesando(true)
    try {
      await apiJson('/api/fotografia/pagos', { method: 'POST', ...cuerpoJson({
        sesionId: Number(seleccion), monto,
        metodoPago: formulario.metodoPago,
        observacion: formulario.observacion.trim() || null,
      }) })
      setFormulario({ ...nuevoPago })
      setAviso('Pago registrado correctamente.')
      await Promise.all([cargarPagos(seleccion), cargarCatalogos()])
    } catch (fallo) { setError(fallo.message) }
    finally { setProcesando(false) }
  }

  const sesion = sesiones.find((s) => String(s.id) === seleccion)
  return <section className="panel op-panel">
    <div className="panel-encabezado"><div><h2>Pagos por sesión</h2><p>Registra abonos y consulta el saldo pendiente.</p></div></div>
    <div className="op-formulario">
      <div className="op-campos"><label>Selecciona la sesión
        <select value={seleccion} onChange={(e) => { setSeleccion(e.target.value); setAviso('') }}>
          <option value="">Seleccionar</option>{sesiones.map((s) => <option key={s.id} value={s.id}>
            Sesión #{s.id} — {nombrePersona(clientes, s.clienteId, 'Cliente')} ({s.estado === 'Cancelada' ? 'Cancelada' : Number(s.precioAcordado) > 0 && Number(s.montoPagado) >= Number(s.precioAcordado) ? 'Pagada' : Number(s.montoPagado) > 0 ? 'Abono parcial' : 'Sin pagar'})
          </option>)}
        </select>
      </label></div>
      {sesion && <div className="op-resumen">
        <div><span>Precio acordado</span><strong>{moneda(sesion.precioAcordado)}</strong></div>
        <div><span>Total abonado</span><strong>{moneda(sesion.montoPagado)}</strong></div>
        <div><span>Saldo pendiente</span><strong>{saldo == null ? '—' : moneda(saldo)}</strong></div>
      </div>}
    </div>
    {error && <div className="mensaje mensaje-error op-mensaje" role="alert">{error}</div>}
    {aviso && <div className="mensaje mensaje-exito op-mensaje" role="status">{aviso}</div>}
    {sesion && sesion.estado !== 'Cancelada' && Number(saldo) > 0 && <form onSubmit={guardar} className="op-formulario">
      <h3>Registrar nuevo abono</h3>
      <div className="op-campos">
        <label>Monto en RD$ *<input type="number" min="0.01" step="0.01" required value={formulario.monto} onChange={(e) => setFormulario((a) => ({ ...a, monto: e.target.value }))}/></label>
        <label>Método de pago *<select required value={formulario.metodoPago} onChange={(e) => setFormulario((a) => ({ ...a, metodoPago: e.target.value }))}>
          <option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option><option>Otro</option>
        </select></label>
        <label>Observación<input maxLength={200} value={formulario.observacion} onChange={(e) => setFormulario((a) => ({ ...a, observacion: e.target.value }))}/></label>
      </div>
      <button className="boton-primario" type="submit" disabled={procesando || cargando}>{procesando ? 'Guardando...' : 'Guardar pago'}</button>
    </form>}
    {sesion && Number(saldo) === 0 && <div className="op-mensaje mensaje mensaje-exito">Esta sesión está pagada completamente.</div>}
    {sesion && sesion.estado === 'Cancelada' && <div className="op-mensaje mensaje mensaje-error">No se registran pagos en sesiones canceladas.</div>}
    {cargando ? <div className="estado-vacio">Consultando pagos...</div> : !seleccion ?
      <div className="estado-vacio">Primero registra una sesión para administrar sus pagos.</div> : !pagos.length ?
      <div className="estado-vacio">Esta sesión todavía no tiene pagos registrados.</div> :
      <div className="tabla-contenedor"><table><thead><tr>
        <th>ID</th><th>Fecha</th><th>Monto</th><th>Método</th><th>Observación</th>
      </tr></thead><tbody>{pagos.map((p) => <tr key={p.id}>
        <td>#{p.id}</td><td>{fechaVisible(p.fechaPago)}</td><td>{moneda(p.monto)}</td>
        <td>{p.metodoPago}</td><td>{p.observacion || '—'}</td>
      </tr>)}</tbody></table></div>}
    <div className="op-pie">{pagos.length} pago(s) en la sesión seleccionada.</div>
  </section>
}
