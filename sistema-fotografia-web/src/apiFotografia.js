// Ayuda compartida para leer las respuestas de nuestra API ASP.NET Core.
export async function apiJson(url, opciones) {
  let respuesta
  try {
    respuesta = await fetch(url, opciones)
  } catch {
    throw new Error('No fue posible contactar la API. Ejecuta SistemaFotografia.API con F5.')
  }
  const contenido = await respuesta.text()
  let datos = null
  if (contenido) {
    try { datos = JSON.parse(contenido) } catch { datos = contenido }
  }
  if (!respuesta.ok) {
    const mensaje = datos?.mensaje ||
      (datos?.errors ? Object.values(datos.errors).flat().join(' ') : null) ||
      datos?.title || (typeof datos === 'string' ? datos : null) ||
      `HTTP ${respuesta.status}`
    throw new Error(mensaje)
  }
  return datos
}

export function cuerpoJson(objeto) {
  return { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(objeto) }
}

export function moneda(valor) {
  return Number(valor || 0).toLocaleString('es-DO', { style: 'currency', currency: 'DOP' })
}

export function fechaVisible(valor) {
  if (!valor) return 'Sin fecha'
  const fecha = new Date(valor)
  return Number.isNaN(fecha.getTime()) ? String(valor) : fecha.toLocaleString('es-DO', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}

export function nombrePersona(registros, id, etiqueta) {
  const dato = registros.find((r) => r.id === id)
  return dato ? `${dato.nombre} ${dato.apellido}` : `${etiqueta} #${id}`
}
