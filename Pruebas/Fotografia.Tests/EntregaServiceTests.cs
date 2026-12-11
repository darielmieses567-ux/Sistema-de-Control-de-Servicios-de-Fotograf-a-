
using Fotografia.Domain.Entities;
using Fotografia.Domain.Repository;
using Fotografia.Infrastructure.Services;
using Moq;
using Xunit;

namespace Fotografia.Tests;

public class EntregaServiceTests
{
    // Creamos el servicio con un repositorio de prueba
    private static EntregaService CrearServicio(
        Mock<ISesionRepository> repositorio)
    {
        return new EntregaService(repositorio.Object);
    }

    // Prueba 1: programar una entrega correctamente
    [Fact]
    public async Task ProgramarEntregaCorrectamente()
    {
        var repositorio = new Mock<ISesionRepository>();

        var sesion = new Sesion
        {
            Id = 1,
            Estado = "Pendiente",
            FechaSesion = DateTime.Now.AddDays(2)
        };

        repositorio.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(sesion);

        var servicio = CrearServicio(repositorio);
        var fechaEntrega = DateTime.Now.AddDays(5);

        await servicio.ProgramarEntregaAsync(1, fechaEntrega);

        Assert.Equal(fechaEntrega, sesion.FechaEstimadaEntrega);

        repositorio.Verify(
            x => x.ActualizarAsync(sesion),
            Times.Once);
    }

    // Prueba 2: la entrega no puede ser antes de la sesion
    [Fact]
    public async Task NoPermitirEntregaAntesDeSesion()
    {
        var repositorio = new Mock<ISesionRepository>();

        var sesion = new Sesion
        {
            Id = 1,
            Estado = "Pendiente",
            FechaSesion = DateTime.Now.AddDays(5)
        };

        repositorio.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(sesion);

        var servicio = CrearServicio(repositorio);

        await Assert.ThrowsAsync<ArgumentException>(
            () => servicio.ProgramarEntregaAsync(
                1, DateTime.Now.AddDays(2)));

        repositorio.Verify(
            x => x.ActualizarAsync(It.IsAny<Sesion>()),
            Times.Never);
    }

    // Prueba 3: no programar entrega de sesion cancelada
    [Fact]
    public async Task NoProgramarEntregaCancelada()
    {
        var repositorio = new Mock<ISesionRepository>();

        var sesion = new Sesion
        {
            Id = 1,
            Estado = "Cancelada",
            FechaSesion = DateTime.Now.AddDays(2)
        };

        repositorio.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(sesion);

        var servicio = CrearServicio(repositorio);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => servicio.ProgramarEntregaAsync(
                1, DateTime.Now.AddDays(5)));
    }

    // Prueba 4: marcar una sesion como entregada
    [Fact]
    public async Task MarcarEntregaCorrectamente()
    {
        var repositorio = new Mock<ISesionRepository>();

        var sesion = new Sesion
        {
            Id = 1,
            Estado = "Pendiente",
            Entregado = false
        };

        repositorio.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(sesion);

        var servicio = CrearServicio(repositorio);

        var antes = DateTime.Now;

        await servicio.MarcarEntregadaAsync(1);

        Assert.True(sesion.Entregado);
        Assert.NotNull(sesion.FechaEntrega);

        Assert.InRange(
            sesion.FechaEntrega.Value,
            antes,
            DateTime.Now);

        repositorio.Verify(
            x => x.ActualizarAsync(sesion),
            Times.Once);
    }

    // Prueba 5: no entregar una sesion cancelada
    [Fact]
    public async Task NoEntregarSesionCancelada()
    {
        var repositorio = new Mock<ISesionRepository>();

        var sesion = new Sesion
        {
            Id = 1,
            Estado = "Cancelada",
            Entregado = false
        };

        repositorio.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(sesion);

        var servicio = CrearServicio(repositorio);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => servicio.MarcarEntregadaAsync(1));

        Assert.False(sesion.Entregado);
    }

    // Prueba 6: no marcar dos veces la misma entrega
    [Fact]
    public async Task NoEntregarDosVeces()
    {
        var repositorio = new Mock<ISesionRepository>();

        var sesion = new Sesion
        {
            Id = 1,
            Estado = "Pendiente",
            Entregado = true
        };

        repositorio.Setup(x => x.ObtenerPorIdAsync(1))
            .ReturnsAsync(sesion);

        var servicio = CrearServicio(repositorio);

        await Assert.ThrowsAsync<InvalidOperationException>(
            () => servicio.MarcarEntregadaAsync(1));

        repositorio.Verify(
            x => x.ActualizarAsync(It.IsAny<Sesion>()),
            Times.Never);
    }

    // Prueba 7: consultar las entregas atrasadas
    [Fact]
    public async Task ConsultarEntregasAtrasadas()
    {
        var repositorio = new Mock<ISesionRepository>();

        var sesionAtrasada = new Sesion
        {
            Id = 1,
            FechaEstimadaEntrega = DateTime.Now.AddDays(-2)
        };

        var sesionFutura = new Sesion
        {
            Id = 2,
            FechaEstimadaEntrega = DateTime.Now.AddDays(5)
        };

        var sesionSinFecha = new Sesion
        {
            Id = 3,
            FechaEstimadaEntrega = null
        };

        var pendientes = new List<Sesion>
        {
            sesionAtrasada,
            sesionFutura,
            sesionSinFecha
        };

        repositorio.Setup(
            x => x.ObtenerPendientesEntregaAsync())
            .ReturnsAsync(pendientes);

        var servicio = CrearServicio(repositorio);

        var atrasadas = await servicio.ObtenerAtrasadasAsync();

        var resultado = Assert.Single(atrasadas);

        Assert.Equal(1, resultado.Id);
    }
}
