# Sistema de Control de Servicios de Fotografía

## Descripción

Este es mi proyecto final de programación. Consiste en una aplicación web llamada FotoGestión que permite llevar el control de los servicios de un estudio fotográfico.

La idea es organizar en un solo lugar la información de los clientes, fotógrafos, paquetes, sesiones, pagos y entregas.

## Tecnologías utilizadas

- C# y ASP.NET Core Web API.
- React para la página web.
- SQL Server para guardar los datos.
- Entity Framework Core para trabajar con la base de datos.
- Visual Studio para desarrollar el backend.
- Node.js y Vite para ejecutar React.
- Git y GitHub para guardar los cambios.

## Funciones del sistema

El sistema tiene diferentes secciones:

- Clientes: registrar, consultar y actualizar sus datos.
- Fotógrafos: consultar y administrar su información.
- Paquetes: consultar paquetes y calcular precios con descuentos.
- Sesiones: registrar, consultar y reprogramar sesiones fotográficas.
- Pagos: registrar abonos y consultar el dinero pendiente.
- Entregas: consultar trabajos pendientes y atrasados.
- Reportes: consultar ingresos, sesiones por fotógrafo y saldos pendientes.

Algunas operaciones adicionales, como eliminar registros y completar entregas, todavía requieren pruebas finales.

## Organización del proyecto

El proyecto de C# está dividido en tres partes:

- Fotografia.Domain: contiene las entidades, interfaces y clases de dominio.
- Fotografia.Infrastructure: contiene los servicios, repositorios y el acceso a SQL Server.
- SistemaFotografia.API: contiene los controladores que permiten comunicar React con el backend.

La carpeta sistema-fotografia-web contiene la página desarrollada con React.

La carpeta Documentacion contiene los requisitos, el diagrama de clases y la explicación de programación orientada a objetos.

## Cómo ejecutar el proyecto

Para ejecutar el sistema localmente se necesita tener instalado Visual Studio con .NET, SQL Server LocalDB y Node.js.

Primero se debe abrir la solución de C# en Visual Studio y comprobar que la base de datos FotografiaDB esté configurada y actualizada.

Después se ejecuta SistemaFotografia.API con F5.

Para iniciar React, se abre una terminal dentro de la carpeta sistema-fotografia-web y se ejecutan estos comandos:

```powershell
npm.cmd install
npm.cmd run dev
```

Luego se abre la dirección que muestra Vite, normalmente http://localhost:5173.

Para que las consultas funcionen, la API y la base de datos también deben estar disponibles.

## Programación orientada a objetos

En este proyecto utilicé clases, objetos, constructores, herencia, abstracción, polimorfismo y sobrecarga de métodos.

Un ejemplo se encuentra en el archivo Cotizaciones.cs, donde desarrollé distintas formas de calcular el precio de los paquetes fotográficos.

## Pruebas realizadas

Realicé pruebas desde Swagger y desde React.

Entre ellas están el registro de clientes, la consulta de fotógrafos y paquetes, el cálculo de descuentos, el registro de pagos, la consulta de reportes y la reprogramación de sesiones.

También comprobé que varios cambios permanecieran guardados después de actualizar la página.

## Estado del proyecto

El sistema funciona localmente en mi computadora. El código se encuentra en GitHub para poder revisarlo.

Todavía no está publicado como una página web accesible desde cualquier computadora. Para utilizarlo desde otro equipo se necesita configurar y ejecutar sus componentes, o realizar un despliegue.

## Conclusión

Con este proyecto pude poner en práctica varios temas vistos en clase y comprender mejor cómo se relacionan una página web, una API y una base de datos.

También aprendí a organizar el código en capas y a aplicar conceptos de programación orientada a objetos en un sistema basado en una necesidad real.
