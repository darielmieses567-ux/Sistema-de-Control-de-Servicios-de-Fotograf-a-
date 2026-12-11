import { useCallback, useEffect, useState } from 'react'
import './App.css'
import Clientes from './Clientes.jsx'
import { Fotografos, Paquetes } from './Catalogos.jsx'
import Sesiones from './Sesiones.jsx'
import Pagos from './Pagos.jsx'
import Reportes from './Reportes.jsx'

// Cada apartado del menú tiene una identificación única.
const secciones = [
  { id: 'inicio', nombre: 'Inicio', icono: '▦' },
  { id: 'clientes', nombre: 'Clientes', icono: '♙' },
  { id: 'fotografos', nombre: 'Fotógrafos', icono: '◉' },
  { id: 'paquetes', nombre: 'Paquetes', icono: '◫' },
  { id: 'sesiones', nombre: 'Sesiones', icono: '▣' },
  { id: 'pagos', nombre: 'Pagos', icono: '▤' },
  { id: 'entregas', nombre: 'Entregas', icono: '▧' },
  { id: 'reportes', nombre: 'Reportes', icono: '▥' },
]

function mostrarFecha(fecha) {
  if (!fecha) return 'Sin fecha'
  const valor = new Date(fecha)
  if (Number.isNaN(valor.getTime())) return String(fecha)
  return valor.toLocaleDateString('es-DO', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

function TablaEntregas({ entregas, atrasadas, onCompletar, guardando }) {
  if (!entregas.length) {
    return (
      <div className="estado-vacio">
        <span className="vacio-icono">✓</span>
        <h3>No hay entregas pendientes</h3>
        <p>Cuando existan entregas pendientes, aparecerán aquí.</p>
      </div>
    )
  }

  const idsAtrasados = new Set(atrasadas.map((item) => item.id))

  return (
    <div className="tabla-contenedor">
      <table>
        <thead>
          <tr>
            <th>Sesión</th><th>Cliente</th><th>Fotógrafo</th>
            <th>Fecha estimada</th><th>Estado</th><th>Acción</th>
          </tr>
        </thead>
        <tbody>
          {entregas.map((entrega) => (
            <tr key={entrega.id}>
              <td className="identificador">#{entrega.id}</td>
              <td>Cliente #{entrega.clienteId}</td>
              <td>Fotógrafo #{entrega.fotografoId}</td>
              <td>{mostrarFecha(entrega.fechaEstimadaEntrega)}</td>
              <td>
                <span className={idsAtrasados.has(entrega.id) ? 'etiqueta etiqueta-roja' : 'etiqueta etiqueta-ambar'}>
                  {idsAtrasados.has(entrega.id) ? 'Atrasada' : 'Pendiente'}
                </span>
              </td>
              <td>
                <button
                  type="button"
                  className="boton-texto"
                  disabled={guardando === entrega.id}
                  onClick={() => onCompletar(entrega.id)}
                >
                  {guardando === entrega.id ? 'Guardando...' : 'Marcar entregada'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function App() {
  const [seccion, setSeccion] = useState('inicio')
  const [pendientes, setPendientes] = useState([])
  const [atrasadas, setAtrasadas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [aviso, setAviso] = useState('')
  const [guardando, setGuardando] = useState(null)
  const [totalClientes, setTotalClientes] = useState(null)

  // Estas rutas YA existen en nuestra API de fotografía.
  const cargarEntregas = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      const [respuestaPendientes, respuestaAtrasadas] = await Promise.all([
        fetch('/api/fotografia/entregas/pendientes'),
        fetch('/api/fotografia/entregas/atrasadas'),
      ])
      if (!respuestaPendientes.ok || !respuestaAtrasadas.ok) {
        throw new Error('La API devolvió un error al consultar entregas.')
      }
      const listaPendientes = await respuestaPendientes.json()
      const listaAtrasadas = await respuestaAtrasadas.json()
      if (!Array.isArray(listaPendientes) || !Array.isArray(listaAtrasadas)) {
        throw new Error('La respuesta no contiene una lista de entregas.')
      }
      setPendientes(listaPendientes)
      setAtrasadas(listaAtrasadas)
    } catch (fallo) {
      setError(`${fallo.message} Comprueba que SistemaFotografia.API esté ejecutándose con F5.`)
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarEntregas()
  }, [cargarEntregas])

  const cargarTotalClientes = useCallback(async () => {
    try {
      const respuesta = await fetch('/api/fotografia/clientes')
      if (!respuesta.ok) throw new Error('No se pudo consultar clientes')
      const datos = await respuesta.json()
      setTotalClientes(Array.isArray(datos) ? datos.length : null)
    } catch {
      setTotalClientes(null)
    }
  }, [])

  useEffect(() => { cargarTotalClientes() }, [cargarTotalClientes])


  async function completarEntrega(id) {
    const confirmado = window.confirm(`¿Deseas marcar como completada la entrega de la sesión #${id}?`)
    if (!confirmado) return

    setGuardando(id)
    setAviso('')
    setError('')
    try {
      const respuesta = await fetch(`/api/fotografia/entregas/sesion/${id}/completar`, {
        method: 'PUT',
      })
      if (!respuesta.ok) {
        const contenido = await respuesta.json().catch(() => null)
        throw new Error(contenido?.mensaje || `Error HTTP ${respuesta.status}`)
      }
      setAviso(`La entrega de la sesión #${id} se marcó como completada.`)
      await cargarEntregas()
    } catch (fallo) {
      setError(`No fue posible completar la entrega. ${fallo.message}`)
    } finally {
      setGuardando(null)
    }
  }

  const actual = secciones.find((item) => item.id === seccion)
  const paginaEntregas = seccion === 'entregas'
  const paginaInicio = seccion === 'inicio'

  return (
    <div className="aplicacion">
      <aside className="barra-lateral">
        <div className="marca">
          <div className="marca-icono">📷</div>
          <div><strong>FotoGestión</strong><span>Control de servicios</span></div>
        </div>

        <div className="menu-subtitulo">MENÚ PRINCIPAL</div>
        <nav className="navegacion" aria-label="Menú principal">
          {secciones.map((item) => (
            <button
              key={item.id}
              type="button"
              className={seccion === item.id ? 'enlace-menu activo' : 'enlace-menu'}
              onClick={() => { setSeccion(item.id); setAviso('') }}
            >
              <span className="icono-menu" aria-hidden="true">{item.icono}</span>
              <span>{item.nombre}</span>
            </button>
          ))}
        </nav>
        <div className="barra-pie">
          <div className="punto-version" />
          <div><strong>Proyecto final</strong><span>React + ASP.NET Core</span></div>
        </div>
      </aside>

      <main className="contenido">
        <header className="barra-superior">
          <div className="ruta">Sistema de Fotografía <span>/</span> {actual.nombre}</div>
          <div className="usuario">Modo desarrollo <span className="avatar">FG</span></div>
        </header>

        <div className="cuerpo">
          <div className="titulo-pagina">
            <div>
              <span className="eyebrow">SISTEMA DE CONTROL DE SERVICIOS DE FOTOGRAFÍA</span>
              <h1>{paginaInicio ? 'Panel principal' : actual.nombre}</h1>
              <p>{paginaInicio ? 'Consulta las entregas y administra tu estudio desde un solo lugar.' :
                paginaEntregas ? 'Controla las entregas pendientes y atrasadas de tus sesiones.' :
                  `Área de administración de ${actual.nombre.toLowerCase()}.`}</p>
            </div>
            {(paginaInicio || paginaEntregas) && (
              <button type="button" className="boton-primario" onClick={cargarEntregas} disabled={cargando}>
                ↻ {cargando ? 'Consultando...' : 'Actualizar datos'}
              </button>
            )}
          </div>

          {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}
          {aviso && <div className="mensaje mensaje-exito" role="status">{aviso}</div>}

          {paginaInicio && (
            <>
              <div className="estadisticas">
                <div className="estadistica"><div className="estadistica-icono icono-azul">▧</div><p>Entregas pendientes</p><strong>{cargando || error ? '—' : pendientes.length}</strong><span>Datos de la API</span></div>
                <div className="estadistica"><div className="estadistica-icono icono-rosa">!</div><p>Entregas atrasadas</p><strong>{cargando || error ? '—' : atrasadas.length}</strong><span>Requieren atención</span></div>
                <div className="estadistica"><div className="estadistica-icono icono-violeta">♙</div><p>Clientes</p><strong>{totalClientes ?? "—"}</strong><span>{totalClientes == null ? "Consulta no disponible" : "Registrados en la API"}</span></div>
                <div className="estadistica"><div className="estadistica-icono icono-verde">▤</div><p>Pagos</p><strong>—</strong><span>Consulta pendiente de integrar</span></div>
              </div>

              <section className="panel">
                <div className="panel-encabezado">
                  <div><h2>Entregas pendientes</h2><p>Información real consultada desde nuestra API.</p></div>
                  <button type="button" className="boton-texto" onClick={() => setSeccion('entregas')}>Ver todas →</button>
                </div>
                {cargando ? <div className="estado-vacio"><p>Consultando entregas...</p></div> : error ? <div className="estado-vacio"><p>La información estará disponible cuando se conecte la API.</p></div> : (
                  <TablaEntregas entregas={pendientes.slice(0, 5)} atrasadas={atrasadas} onCompletar={completarEntrega} guardando={guardando} />
                )}
              </section>

              <div className="nota-inferior">
                <span className="nota-icono">i</span>
                <div><strong>Primera versión del frontend</strong><p>Las ocho secciones están conectadas a la API. Prueba cada operación antes de entregar el proyecto.</p></div>
              </div>
            </>
          )}

          {paginaEntregas && (
            <section className="panel">
              <div className="panel-encabezado">
                <div><h2>Listado de entregas pendientes</h2><p>Las atrasadas se muestran destacadas.</p></div>
                <span className="etiqueta etiqueta-neutra">{!cargando && !error ? `${pendientes.length} pendientes` : 'Consultando'}</span>
              </div>
              {cargando ? <div className="estado-vacio"><p>Consultando entregas...</p></div> : error ? <div className="estado-vacio"><p>Comprueba que la API esté ejecutándose.</p></div> : (
                <TablaEntregas entregas={pendientes} atrasadas={atrasadas} onCompletar={completarEntrega} guardando={guardando} />
              )}
            </section>
          )}

          {seccion === 'clientes' && (
            <Clientes onChange={cargarTotalClientes} />
          )}

          {seccion === 'fotografos' && <Fotografos />}

          {seccion === 'paquetes' && <Paquetes />}

          {seccion === 'sesiones' && <Sesiones />}

          {seccion === 'pagos' && <Pagos />}

          {seccion === 'reportes' && <Reportes />}
        </div>
      </main>
    </div>
  )
}

export default App
