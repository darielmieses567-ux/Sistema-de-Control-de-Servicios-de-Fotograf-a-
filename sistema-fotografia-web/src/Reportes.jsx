import { useCallback, useEffect, useState } from 'react'
import { apiJson, moneda, nombrePersona } from './apiFotografia.js'
import './Operaciones.css'

function fechaISO(fecha) {
  const y = fecha.getFullYear()
  return `${y}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
}

const hoy = new Date()
const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1)

export default function Reportes() {
  const [fechaInicio, setFechaInicio] = useState(fechaISO(inicioMes))
  const [fechaFin, setFechaFin] = useState(fechaISO(hoy))
  const [ingresos, setIngresos] = useState(null)
  const [porFotografo, setPorFotografo] = useState({})
  const [pendientes, setPendientes] = useState([])
  const [fotografos, setFotografos] = useState([])
  const [clientes, setClientes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      if (fechaFin < fechaInicio) throw new Error('La fecha final no puede ser anterior a la inicial.')
      const [resIngresos, resFotografo, resPendientes, resFotografos, resClientes] = await Promise.all([
        apiJson(`/api/fotografia/reportes/ingresos?fechaInicio=${fechaInicio}T00:00:00&fechaFin=${fechaFin}T23:59:59`),
        apiJson('/api/fotografia/reportes/sesiones-por-fotografo'),
        apiJson('/api/fotografia/reportes/pagos-pendientes'),
        apiJson('/api/fotografia/fotografos'),
        apiJson('/api/fotografia/clientes'),
      ])
      setIngresos(resIngresos.totalIngresos)
      setPorFotografo(resFotografo || {})
      setPendientes(Array.isArray(resPendientes) ? resPendientes : [])
      setFotografos(Array.isArray(resFotografos) ? resFotografos : [])
      setClientes(Array.isArray(resClientes) ? resClientes : [])
    } catch (fallo) { setError(fallo.message); setIngresos(null) }
    finally { setCargando(false) }
  }, [fechaInicio, fechaFin])

  useEffect(() => { cargar() }, [cargar])

  const sesionesPorFotografo = Object.entries(porFotografo).map(([id, cantidad]) => ({ id: Number(id), cantidad }))
  const saldoTotal = pendientes.reduce((suma, x) => suma + Number(x.saldoPendiente || 0), 0)

  return <section className="panel op-panel">
    <div className="panel-encabezado"><div>
      <h2>Reportes del estudio</h2>
      <p>Ingresos, sesiones por fotógrafo y saldos pendientes consultados en SQL Server.</p>
    </div></div>
    <div className="op-formulario">
      <div className="op-campos">
        <label>Desde<input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)}/></label>
        <label>Hasta<input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)}/></label>
      </div>
      <button className="op-btn" onClick={cargar} disabled={cargando} type="button">↻ Consultar reportes</button>
    </div>
    {error && <div className="mensaje mensaje-error op-mensaje" role="alert">{error}</div>}
    <div className="op-resumen op-margen">
      <div><span>Ingresos en período</span><strong>{cargando || ingresos == null ? '—' : moneda(ingresos)}</strong></div>
      <div><span>Sesiones con deuda</span><strong>{cargando ? '—' : pendientes.length}</strong></div>
      <div><span>Saldo total pendiente</span><strong>{cargando ? '—' : moneda(saldoTotal)}</strong></div>
    </div>
    <div className="op-subtitulo"><h3>Sesiones por fotógrafo</h3></div>
    {!cargando && sesionesPorFotografo.length ? <div className="tabla-contenedor"><table>
      <thead><tr><th>Fotógrafo</th><th>Sesiones</th></tr></thead>
      <tbody>{sesionesPorFotografo.map((x) => <tr key={x.id}>
        <td>{nombrePersona(fotografos, x.id, 'Fotógrafo')}</td><td>{x.cantidad}</td>
      </tr>)}</tbody>
    </table></div> : <div className="op-vacio">{cargando ? 'Consultando...' : 'No hay sesiones por fotógrafo.'}</div>}
    <div className="op-subtitulo"><h3>Sesiones con pagos pendientes</h3></div>
    {!cargando && pendientes.length ? <div className="tabla-contenedor"><table>
      <thead><tr><th>Sesión</th><th>Cliente</th><th>Precio</th><th>Pagado</th><th>Saldo</th></tr></thead>
      <tbody>{pendientes.map((x) => <tr key={x.sesionId}>
        <td>#{x.sesionId}</td><td>{nombrePersona(clientes, x.clienteId, 'Cliente')}</td>
        <td>{moneda(x.precioAcordado)}</td><td>{moneda(x.montoPagado)}</td><td>{moneda(x.saldoPendiente)}</td>
      </tr>)}</tbody></table></div> : <div className="op-vacio">{cargando ? 'Consultando...' : 'No hay pagos pendientes.'}</div>}
    <div className="op-pie">Los reportes se calculan sobre los datos disponibles en la API.</div>
  </section>
}
