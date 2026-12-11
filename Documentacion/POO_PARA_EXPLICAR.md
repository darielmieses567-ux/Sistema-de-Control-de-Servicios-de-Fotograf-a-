EVIDENCIAS DE PROGRAMACIÓN ORIENTADA A OBJETOS (POO)

Proyecto: Sistema de Control de Servicios de Fotografía

1. Introducción

En mi proyecto utilicé varios conceptos de programación orientada a objetos que aprendimos en clase.

Estos conceptos me ayudaron a organizar mejor el código y a crear clases que pueden trabajar juntas.

Un ejemplo está en el archivo Cotizaciones.cs, dentro de Fotografia.Domain, en la carpeta Precios.

2. Clases y objetos

En mi sistema tengo clases como Cliente, Fotografo, Paquete, Sesion y Pago.

Cada clase representa una parte del estudio fotográfico.

Por ejemplo, la clase Cliente guarda el nombre, apellido, teléfono y correo de una persona.

Cuando registramos un cliente, estamos trabajando con un objeto que contiene esos datos.

3. Clase abstracta

Utilicé una clase abstracta llamada PoliticaCotizacion.

Esta clase representa una regla general para calcular precios de paquetes fotográficos.

Es abstracta porque no está pensada para crear objetos directamente de ella, sino para que otras clases puedan heredar sus características.

4. Método abstracto

Dentro de PoliticaCotizacion tengo un método abstracto llamado CalcularTotal.

Este método indica que se debe realizar un cálculo, pero no contiene la fórmula que utilizará cada clase.

Las clases que heredan de PoliticaCotizacion son las encargadas de implementar ese cálculo.

5. Herencia

La herencia permite que una clase aproveche características de otra.

En el proyecto tengo dos clases que heredan de PoliticaCotizacion:

- CotizacionNormal: calcula el precio normal del paquete.
- CotizacionConDescuento: calcula el precio aplicando un descuento.

De esta manera no tengo que repetir toda la estructura para cada tipo de cotización.

6. Constructores

Los constructores se ejecutan cuando creamos un objeto y permiten darle valores iniciales.

En mi proyecto utilicé estos constructores:

- PoliticaCotizacion(string nombre): recibe el nombre de la regla.
- CotizacionNormal(): inicializa una cotización normal.
- CotizacionConDescuento(decimal descuentoPorcentaje): recibe el porcentaje de descuento y verifica que esté dentro del rango permitido.

Así los objetos pueden comenzar con la información necesaria.

7. Polimorfismo

El polimorfismo permite que un mismo método tenga diferentes comportamientos según el objeto que lo utilice.

En mi proyecto, las clases CotizacionNormal y CotizacionConDescuento utilizan el método CalcularTotal.

La primera devuelve el precio normal y la segunda calcula el precio con descuento.

Para implementar esos comportamientos utilicé la palabra override.

8. Sobrecarga de métodos

La sobrecarga consiste en tener varios métodos con el mismo nombre, pero con diferentes parámetros.

En la clase CotizadorPaquetes tengo dos métodos llamados Calcular.

El primero recibe solamente un paquete:

Calcular(Paquete paquete)

El segundo recibe un paquete y un porcentaje de descuento:

Calcular(Paquete paquete, decimal descuentoPorcentaje)

Esto permite calcular el precio normal o el precio con descuento dependiendo de los datos que enviemos.

9. Prueba realizada en Swagger

Para comprobar que esta parte del proyecto funciona, utilicé Swagger.

Consulté una cotización del Paquete Básico, que tiene un precio de RD$3,500.

Le apliqué un descuento del 10 %.

El cálculo fue:

Precio original: RD$3,500

Descuento del 10 %: RD$350

Precio final: RD$3,150

Swagger devolvió el resultado correctamente con una respuesta 200 OK.

Esta operación solamente calcula una cotización. No modifica el precio original del paquete ni registra un pago.

10. Conclusión

Con esta parte del proyecto pude practicar clases abstractas, métodos abstractos, constructores, herencia, polimorfismo y sobrecarga de métodos.

Al principio estos conceptos eran difíciles de entender, pero al utilizarlos para calcular precios de paquetes fotográficos pude comprender mejor para qué sirven.

También aprendí que la programación orientada a objetos ayuda a reutilizar código y organizar las funciones de un sistema.