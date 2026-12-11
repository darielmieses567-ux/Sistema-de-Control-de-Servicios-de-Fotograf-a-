
using Fotografia.Domain.Entities;
using Fotografia.Domain.Repository;
using Fotografia.Infrastructure.Services;
using Moq;
using Xunit;

namespace Fotografia.Tests;

public class ClienteServiceTests
{
    // Prueba 1: registrar un cliente nuevo
    [Fact]
    public async Task RegistrarClienteNuevo()
    {
        var clientes = new Mock<IClienteRepository>();
        var sesiones = new Mock<ISesionRepository>();

        clientes.Setup(x => x.ExisteCorreoAsync(
            It.IsAny<string>())).ReturnsAsync(false);

        clientes.Setup(x => x.ExisteTelefonoAsync(
            It.IsAny<string>())).ReturnsAsync(false);

        var servicio = new ClienteService(
            clientes.Object, sesiones.Object);

        var cliente = new Cliente
        {
            Nombre = "Juan",
            Apellido = "Perez",
            Correo = "juan@ejemplo.com",
            Telefono = "8095551234"
        };

        await servicio.RegistrarClienteAsync(cliente);

        clientes.Verify(x => x.AgregarAsync(
            It.IsAny<Cliente>()), Times.Once);
    }

    // Prueba 2: rechazar un correo repetido
    [Fact]
    public async Task NoPermitirCorreoDuplicado()
    {
        var clientes = new Mock<IClienteRepository>();
        var sesiones = new Mock<ISesionRepository>();

        clientes.Setup(x => x.ExisteCorreoAsync(
            "juan@ejemplo.com")).ReturnsAsync(true);

        var servicio = new ClienteService(
            clientes.Object, sesiones.Object);

        var cliente = new Cliente
        {
            Nombre = "Juan",
            Apellido = "Perez",
            Correo = "juan@ejemplo.com",
            Telefono = "8095551234"
        };

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => servicio.RegistrarClienteAsync(cliente));

        clientes.Verify(x => x.AgregarAsync(
            It.IsAny<Cliente>()), Times.Never);
    }

    // Prueba 3: rechazar un telefono repetido
    [Fact]
    public async Task NoPermitirTelefonoDuplicado()
    {
        var clientes = new Mock<IClienteRepository>();
        var sesiones = new Mock<ISesionRepository>();

        clientes.Setup(x => x.ExisteCorreoAsync(
            It.IsAny<string>())).ReturnsAsync(false);

        clientes.Setup(x => x.ExisteTelefonoAsync(
            "8095551234")).ReturnsAsync(true);

        var servicio = new ClienteService(
            clientes.Object, sesiones.Object);

        var cliente = new Cliente
        {
            Nombre = "Laura",
            Apellido = "Martinez",
            Correo = "laura@ejemplo.com",
            Telefono = "8095551234"
        };

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => servicio.RegistrarClienteAsync(cliente));

        clientes.Verify(x => x.AgregarAsync(
            It.IsAny<Cliente>()), Times.Never);
    }

    // Prueba 4: rechazar un correo incorrecto
    [Fact]
    public async Task NoPermitirCorreoInvalido()
    {
        var clientes = new Mock<IClienteRepository>();
        var sesiones = new Mock<ISesionRepository>();

        var servicio = new ClienteService(
            clientes.Object, sesiones.Object);

        var cliente = new Cliente
        {
            Nombre = "Carlos",
            Apellido = "Rodriguez",
            Correo = "correo-incorrecto",
            Telefono = "8095555678"
        };

        await Assert.ThrowsAsync<ArgumentException>(
            () => servicio.RegistrarClienteAsync(cliente));

        clientes.Verify(x => x.AgregarAsync(
            It.IsAny<Cliente>()), Times.Never);
    }
}
