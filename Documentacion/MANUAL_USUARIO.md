# Manual de usuario — FotoGestión

**Proyecto:** Sistema de Control de Servicios de Fotografía  
**Tipo:** Aplicación web para la administración de un estudio fotográfico  
**Tecnologías:** React, ASP.NET Core Web API, C#, Entity Framework Core y SQL Server  
**Modalidad:** Ejecución local para fines académicos

## 1. ¿Qué es FotoGestión?

FotoGestión es una aplicación que permite organizar en un mismo lugar la información de los clientes, los fotógrafos, los paquetes fotográficos, las sesiones, los pagos, las entregas y los reportes. Su objetivo es facilitar la administración del estudio y reducir los errores al registrar operaciones.

## 2. Cómo entrar al sistema

Para usar la página en un equipo nuevo, primero es necesario preparar SQL Server, configurar la conexión de la API y ejecutar el proyecto `SistemaFotografia.API` desde Visual Studio. Después, abrir una terminal en `sistema-fotografia-web` y ejecutar:

```powershell
npm.cmd install
npm.cmd run dev
```

Abrir la dirección indicada por Vite; normalmente `http://localhost:5173/`. La API de desarrollo se ha utilizado en `https://localhost:7015`, pero el puerto puede variar en otros equipos.

**Importante:** El repositorio de GitHub contiene el código fuente; no es una página pública ejecutándose automáticamente. La base de datos también debe estar disponible para consultar y guardar información.

## 3. Menú principal

A la izquierda se encuentra el menú con las opciones **Inicio, Clientes, Fotógrafos, Paquetes, Sesiones, Pagos, Entregas y Reportes**. Presiona el nombre de una sección para entrar a ella.

## 4. Clientes

En **Clientes** se pueden consultar los registros y usar la barra de búsqueda para localizar una persona por nombre, teléfono o correo.

Para agregar un cliente, presiona **+ Nuevo cliente**, completa los datos y selecciona **Guardar cliente**. El **nombre** y el **apellido** son obligatorios. También debes indicar **al menos un teléfono o un correo electrónico**. Si dejas vacíos los datos obligatorios, el sistema muestra una advertencia y no permite continuar.

Cada registro muestra opciones de **Editar** y **Eliminar**. Utiliza estas operaciones solamente cuando sea necesario y revisa los datos antes de guardar los cambios. Pueden existir restricciones para eliminar clientes asociados con sesiones.

## 5. Fotógrafos

La sección **Fotógrafos** muestra los profesionales registrados, su especialidad y su teléfono. Puedes buscar un registro, actualizar la lista y entrar al formulario mediante **+ Nuevo fotógrafo**. También aparecen las acciones para editar y eliminar registros.

Antes de agregar una nueva sesión, comprueba que el fotógrafo necesario exista en el sistema.

## 6. Paquetes

En **Paquetes** se consultan el nombre, la descripción, el precio y la cantidad de fotografías de cada servicio. Utiliza **+ Nuevo paquete** para registrar un paquete y **Editar** para modificarlo.

El botón **Cotizar** permite trabajar con el cálculo del precio de un paquete. El proyecto incluye ejemplos de cotización normal y con descuentos. Confirma los importes antes de utilizar una cotización.

## 7. Sesiones

En **Sesiones** se observa el cliente, el fotógrafo, el paquete, la fecha, el estado y el saldo de cada reserva.

Para registrar una sesión, presiona **+ Nueva sesión** y completa los datos del formulario. Debes seleccionar un cliente, un fotógrafo y un paquete existentes, además de una fecha válida. El sistema dispone de reglas para evitar que un fotógrafo tenga sesiones que se solapen en el mismo horario.

En el listado hay opciones para **Reprogramar** una sesión, **Entrega** (programar una fecha estimada) y **Cancelar**. Verifica cuidadosamente la fecha y el estado antes de confirmar una operación.

**Nota:** Las sesiones que aparecen con fecha anterior al día actual no necesariamente cambian de estado de forma automática. Revisa su estado antes de utilizarlas en pruebas.

## 8. Pagos y abonos

En **Pagos**, selecciona primero una sesión. La página presenta tres valores: **Precio acordado**, **Total abonado** y **Saldo pendiente**.

Para registrar un abono, introduce el monto, elige el método de pago y escribe una observación si hace falta. Después utiliza **Guardar pago**. El monto debe ser mayor que cero y no debe superar el saldo pendiente. Una sesión cancelada no debe aceptar pagos nuevos.

Por ejemplo, si una sesión cuesta **RD$3,500** y se registra un abono de **RD$500**, el saldo restante será **RD$3,000**.

**Precaución:** Registrar un pago modifica datos reales en la base seleccionada. Usa una base de prueba si solo quieres demostrar el funcionamiento.

## 9. Entregas

La sección **Entregas** muestra las sesiones pendientes de entrega. Las que tienen una fecha estimada ya vencida aparecen como **Atrasadas** y destacadas visualmente.

La opción **Marcar entregada** se utiliza cuando realmente se ha completado la entrega. No la presiones para hacer una prueba visual, porque puede cambiar el estado del registro.

Si la columna **Fecha estimada** indica **Sin fecha**, puedes revisar esa sesión en el módulo **Sesiones** y programar la entrega si corresponde.

## 10. Reportes

En **Reportes** se selecciona un período mediante los campos **Desde** y **Hasta**, y se utiliza el botón **Consultar reportes**.

La página muestra indicadores como **Ingresos en período**, **Sesiones con deuda** y **Saldo total pendiente**. También incluye información de **Sesiones por fotógrafo**. Los resultados dependen de los datos registrados en SQL Server y del período consultado.

## 11. Mensajes y problemas frecuentes

**No se puede contactar la API:** confirma que el proyecto ASP.NET Core esté ejecutándose, que Swagger abra y que `vite.config.js` apunte al puerto correcto.

**La pantalla aparece vacía:** puede significar que la base de datos todavía no tiene registros. Comprueba que la API esté conectada a la base prevista.

**No deja guardar un cliente:** revisa nombre, apellido y que exista al menos un teléfono o un correo.

**No deja crear una sesión:** revisa que el cliente, el fotógrafo y el paquete existan, que la fecha sea válida y que no haya un choque de horarios.

**No deja registrar un abono:** verifica que el monto sea positivo, no supere el saldo y la sesión no esté cancelada.

**El navegador muestra un error de certificado HTTPS:** en un equipo nuevo puede ser necesario confiar en el certificado local de desarrollo de ASP.NET Core. Revisa la configuración de Visual Studio y sigue las indicaciones del entorno de desarrollo; no desactives la seguridad de HTTPS en un entorno público.

## 12. Evidencia y alcance de las pruebas

En la revisión realizada para la entrega académica se observaron las pantallas de Clientes, Fotógrafos, Paquetes, Sesiones, Pagos, Entregas y Reportes, así como el funcionamiento de Swagger. Se comprobó la advertencia de campos obligatorios al crear un cliente y la validación que solicita un teléfono o correo. También se obtuvieron compilaciones correctas de React y ASP.NET Core.

Las capturas y comprobaciones visuales no demuestran por sí solas que todas las operaciones de registrar, editar, eliminar, cobrar y completar entregas se hayan probado exhaustivamente desde la interfaz. Esas operaciones deben verificarse antes de utilizar el sistema con información importante.

## 13. Archivos relacionados

Los archivos de apoyo están en la carpeta `Documentacion`:

- `REQUISITOS_BASE.md`: explicación de necesidades y requisitos.
- `DIAGRAMA_CLASES.mmd` y `Diagrama_Clases_FotoGestion.png`: clases utilizadas.
- `Diagrama_ER_FotoGestion.mmd` y `Diagrama_ER_FotoGestion.png`: estructura y relaciones de la base de datos.
- `CREACION_BD.sql`: script de creación de tablas.
- `POO_PARA_EXPLICAR.md`: explicación de los conceptos de programación orientada a objetos aplicados al proyecto.

**Fin del manual.**
