# Sistema de Control de Servicios de Fotografía

Proyecto final de Programación

# 1. Descripción del proyecto

Mi proyecto se llama Sistema de Control de Servicios de Fotografía. La aplicación también tiene el nombre de FotoGestión.

La idea de este proyecto es crear una página web que ayude a un estudio fotográfico a organizar sus clientes, fotógrafos, paquetes, sesiones, pagos y entregas.

El sistema permite guardar la información en una base de datos y consultarla cuando sea necesario, sin tener que llevar todos los registros manualmente.

# 2. Problema que quiero resolver

En un estudio fotográfico se pueden presentar problemas cuando la información se guarda en cuadernos, hojas de Excel o diferentes archivos.

Por ejemplo, puede ser difícil saber qué cliente tiene una sesión pendiente, cuánto dinero ha pagado, qué fotógrafo realizará el trabajo o cuándo deben entregarse las fotografías.

Con este proyecto quiero que toda esa información se pueda administrar desde una sola página.

# 3. Objetivo general

Crear un sistema web que permita llevar un mejor control de los servicios de un estudio fotográfico, utilizando una base de datos y las herramientas aprendidas en clase.

# 4. Objetivos específicos

- Registrar y consultar clientes.
- Administrar la información de los fotógrafos.
- Crear paquetes con sus precios y características.
- Registrar y reprogramar sesiones fotográficas.
- Llevar el control de los pagos y el dinero pendiente.
- Consultar las entregas pendientes y atrasadas.
- Mostrar reportes sobre los ingresos y las sesiones.
- Aplicar los conceptos de programación orientada a objetos.

# 5. Usuarios del sistema

El sistema está pensado para la persona que administra un estudio fotográfico.

Desde la página puede consultar los servicios, registrar información y revisar los pagos.

Por el momento, el proyecto no tiene un sistema completo de inicio de sesión con usuarios y contraseñas.

# 6. Requisitos funcionales

Los requisitos funcionales son las acciones que debe permitir realizar el programa.

RF-01. Clientes

Registrar, consultar, editar y eliminar clientes. Ya probamos el registro, la consulta y la edición. Falta comprobar la eliminación.

RF-02. Fotógrafos

Registrar y consultar fotógrafos con sus datos personales y especialidad. También se agregaron opciones para editar y eliminar, que deben comprobarse completamente.

RF-03. Paquetes

Registrar paquetes fotográficos con su nombre, descripción, precio y cantidad de fotografías.

También se pueden calcular cotizaciones aplicando descuentos.

RF-04. Sesiones

Registrar sesiones seleccionando un cliente, un fotógrafo, un paquete y una fecha.

El sistema permite consultar y reprogramar sesiones. También tiene la opción de cancelarlas.

Probamos el registro y la reprogramación desde la página.

RF-05. Pagos

Registrar abonos realizados por los clientes y calcular cuánto dinero falta por pagar.

Probamos un pago de RD$500 y comprobamos que el saldo de la sesión bajó de RD$3,500 a RD$3,000.

RF-06. Entregas

Consultar los trabajos pendientes y atrasados. El sistema también tiene operaciones para programar y completar entregas.

La consulta de entregas ya fue probada.

RF-07. Reportes

Consultar los ingresos, las sesiones realizadas por cada fotógrafo y los pagos pendientes.

Probamos estos reportes utilizando información que ya estaba guardada en la base de datos.

# 7. Requisitos no funcionales

Estos requisitos están relacionados con la forma en que debe funcionar el sistema.

- La página debe ser sencilla de utilizar.
- La información debe guardarse en SQL Server.
- El programa debe mostrar mensajes cuando se realiza una operación o aparece un error.
- Los datos deben validarse para evitar información incorrecta.
- El código debe estar separado en proyectos para mantener un mejor orden.
- La página debe funcionar en navegadores modernos.
- El código debe guardarse en GitHub para tener un respaldo de los cambios.

# 8. Herramientas utilizadas

Para realizar el proyecto utilicé las siguientes tecnologías:

- C#: para programar las clases y las funciones del backend.
- ASP.NET Core Web API:** para comunicar la página con el sistema.
- React: para crear la página web que utiliza el usuario.
- SQL Server: para guardar los datos.
- Entity Framework Core:** para trabajar con la base de datos desde C#.
- Visual Studio: para desarrollar y probar la API.
- Node.js y Vite: para ejecutar el proyecto React durante el desarrollo.
- Git y GitHub: para guardar el código y llevar un control de los cambios.

# 9. Organización del proyecto

Para tener el código organizado, dividí la parte de C# en tres proyectos.

Fotografia.Domain

Aquí están las clases principales del sistema, como Cliente, Fotografo, Paquete y Sesion. También están algunas interfaces y las clases que utilizamos para demostrar conceptos de programación orientada a objetos.

Fotografia.Infrastructure

Aquí se encuentran los servicios, repositorios y el código utilizado para trabajar con la base de datos.

SistemaFotografia.API

Contiene los controladores que reciben las solicitudes de React y permiten realizar operaciones con los datos.

La página React está en una carpeta separada y se comunica con la API mediante solicitudes HTTP.

# 10. Programación orientada a objetos

En el proyecto utilicé varios conceptos aprendidos en clase.

Clases y objetos

Las clases representan elementos del sistema, por ejemplo Cliente, Fotografo, Paquete y Sesion. Cada una tiene propiedades relacionadas con su información.

Constructores

Se utilizan para asignar valores iniciales cuando se crea un objeto. Un ejemplo está en las clases de cotización.

Herencia

Permite que una clase aproveche las características de otra. En el proyecto tenemos CotizacionNormal y CotizacionConDescuento, que heredan de PoliticaCotizacion.

Clases y métodos abstractos

Utilicé una clase abstracta llamada PoliticaCotizacion que define una regla general para calcular precios. Las clases que heredan de ella deben implementar el método CalcularTotal.

Polimorfismo

Permite utilizar distintas formas de calcular un precio dependiendo de la clase de cotización.

Sobrecarga de métodos

En CotizadorPaquetes tengo dos métodos llamados Calcular. Uno recibe solamente el paquete y el otro recibe el paquete y un porcentaje de descuento.

Esto permite utilizar el mismo nombre de método para realizar cálculos con diferentes parámetros.

# 11. Pruebas realizadas

Durante el desarrollo realicé pruebas utilizando Swagger y la página React.

Entre las pruebas realizadas están:

- Consultar clientes registrados.
- Registrar y editar un cliente.
- Consultar fotógrafos y paquetes.
- Calcular una cotización con un 10 % de descuento.
- Registrar un pago y comprobar que el saldo disminuye.
- Consultar reportes con los datos guardados.
- Registrar y reprogramar una sesión.
- Consultar entregas pendientes.

También actualicé la página después de algunas operaciones para comprobar que los cambios permanecían guardados.

# 12. Diseño del sistema

El sistema tiene una página principal con un menú para acceder a las diferentes secciones.

La información pasa desde React hacia la API de C#. Después, el backend utiliza sus servicios y repositorios para trabajar con SQL Server.

También se incluye un diagrama de clases para mostrar cómo están organizadas algunas de las entidades principales del proyecto.

# 13. Estado del proyecto

Actualmente FotoGestión funciona en mi computadora y permite realizar varias de las operaciones principales del estudio fotográfico.

Todavía falta terminar algunas pruebas, revisar los documentos de entrega, actualizar GitHub y preparar la presentación final.

El sistema está funcionando localmente. Para que otras personas puedan utilizarlo desde internet, será necesario publicarlo.

# 14. Conclusión

Con este proyecto he podido practicar varios temas de programación que vimos en clase, como las clases, los métodos, los constructores, la herencia, las clases abstractas y la sobrecarga de métodos.

También aprendí cómo conectar una página hecha con React a una API desarrollada en C# y guardar los datos en SQL Server.

El proyecto me ha permitido comprender mejor cómo se pueden utilizar estos conocimientos para crear un sistema que resuelva una necesidad de la vida real.