# FotoGestión — Interfaz web

Esta carpeta contiene la **interfaz web del Sistema de Control de Servicios de Fotografía**, desarrollada con **React y Vite**. La página permite trabajar con los datos del estudio fotográfico mediante una API creada con C# y ASP.NET Core.

> Esta aplicación se ejecuta **localmente**. Subir el código a GitHub no publica automáticamente la página en Internet.

## Requisitos para ejecutarla

- Node.js y npm instalados.
- La API `SistemaFotografia.API` ejecutándose en el equipo.
- SQL Server o LocalDB configurado para la API, con las tablas del proyecto creadas.

Consulta también el archivo `README.md` de la raíz del repositorio y la carpeta `Documentacion` para conocer la organización y preparación de la base de datos.

## Ejecutar la página paso a paso

**1. Iniciar la API.** Abre la solución de C# en Visual Studio, selecciona `SistemaFotografia.API` como proyecto de inicio y ejecútalo con **F5**. En la configuración local utilizada durante el desarrollo, Swagger abre en:

`https://localhost:7015/swagger/index.html`

La dirección y el puerto pueden variar en otro equipo. Comprueba la dirección real que muestra Visual Studio.

**2. Abrir la terminal.** Desde la raíz del repositorio, entra a la carpeta de la página:

```powershell
cd .\sistema-fotografia-web
```

**3. Instalar dependencias.** Esto se hace al descargar el proyecto por primera vez:

```powershell
npm.cmd install
```

**4. Iniciar React:**

```powershell
npm.cmd run dev
```

**5. Abrir la dirección mostrada por Vite**, normalmente:

`http://localhost:5173/`

No cierres la terminal de Vite ni detengas la API mientras estés usando el sistema.

## Conexión con la API

En desarrollo, React realiza solicitudes a rutas que comienzan con `/api`. Vite redirige estas solicitudes a la API de ASP.NET Core mediante la configuración del archivo `vite.config.js`.

En el equipo utilizado para desarrollar el proyecto, el destino configurado es `https://localhost:7015`. Si la API utiliza otro puerto, modifica el destino en `vite.config.js` para que coincida con el puerto real. Esta configuración es **solo de desarrollo local**.

Si los listados muestran un error de conexión, comprueba primero que:

1. La API siga ejecutándose.
2. Swagger abra desde el navegador.
3. El puerto de `vite.config.js` coincida con el de la API.
4. La conexión de la API con SQL Server esté configurada correctamente.

## Secciones de la página

| Sección | Función principal |
|---|---|
| Inicio | Acceso general a los módulos. |
| Clientes | Consultar y administrar los clientes registrados. |
| Fotógrafos | Consultar y administrar los fotógrafos. |
| Paquetes | Consultar paquetes y realizar cotizaciones. |
| Sesiones | Registrar, consultar, reprogramar y cancelar sesiones; programar entregas. |
| Pagos | Registrar abonos y revisar el total pagado y el saldo pendiente. |
| Entregas | Consultar entregas pendientes y atrasadas. |
| Reportes | Consultar ingresos, sesiones por fotógrafo y saldos pendientes. |

Las funciones que modifican información deben utilizarse con precaución cuando se trabaje con una base de datos que contenga registros importantes.

## Compilar la página

Para comprobar que React puede generar los archivos de la versión de producción:

```powershell
npm.cmd run build
```

El resultado se genera en la carpeta `dist`. **Una compilación correcta no significa que la página esté publicada en Internet ni que todas las operaciones estén probadas**.

## Manual de usuario y documentación

En la raíz del repositorio encontrarás:

- `Documentacion/MANUAL_USUARIO.md`: instrucciones para utilizar las pantallas.
- `Documentacion/REQUISITOS_BASE.md`: requisitos del sistema.
- `Documentacion/DIAGRAMA_CLASES.mmd` y `Documentacion/Diagrama_Clases_FotoGestion.png`: diagrama de clases.
- `Documentacion/Diagrama_ER_FotoGestion.mmd` y `Documentacion/Diagrama_ER_FotoGestion.png`: diagrama entidad-relación.
- `Documentacion/CREACION_BD.sql`: script SQL de creación de tablas.

## Estado de comprobaciones

Durante el desarrollo se comprobó que React compilaba, que Swagger abría, que la navegación mostraba las distintas pantallas y que la creación de clientes rechazaba un nombre vacío o la ausencia simultánea de teléfono y correo. Las demás acciones de escritura, edición y eliminación deben verificarse según el entorno y los datos de prueba.
