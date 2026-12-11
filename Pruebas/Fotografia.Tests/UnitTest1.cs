
using Fotografia.Domain.Precios;
using Xunit;

namespace Fotografia.Tests;

public class CotizacionesTests
{
    // Prueba 1: el precio normal no debe cambiar
    [Fact]
    public void PrecioNormal()
    {
        var cotizacion = new CotizacionNormal();

        decimal resultado = cotizacion.CalcularTotal(3500m);

        Assert.Equal(3500m, resultado);
    }

    // Prueba 2: aplicar un descuento del 10%
    [Fact]
    public void DescuentoDiezPorCiento()
    {
        var cotizacion = new CotizacionConDescuento(10m);

        decimal resultado = cotizacion.CalcularTotal(3500m);

        Assert.Equal(3150m, resultado);
    }

    // Prueba 3: descuento del 100%
    [Fact]
    public void DescuentoCompleto()
    {
        var cotizacion = new CotizacionConDescuento(100m);

        decimal resultado = cotizacion.CalcularTotal(3500m);

        Assert.Equal(0m, resultado);
    }

    // Prueba 4: no permitir descuentos negativos
    [Fact]
    public void DescuentoNegativo()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new CotizacionConDescuento(-10m));
    }

    // Prueba 5: no permitir descuentos mayores de 100%
    [Fact]
    public void DescuentoMayorDeCien()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() =>
            new CotizacionConDescuento(120m));
    }

    // Prueba 6: no permitir un precio normal negativo
    [Fact]
    public void PrecioNormalNegativo()
    {
        var cotizacion = new CotizacionNormal();

        Assert.Throws<ArgumentOutOfRangeException>(() =>
            cotizacion.CalcularTotal(-500m));
    }

    // Prueba 7: no permitir un precio negativo con descuento
    [Fact]
    public void PrecioConDescuentoNegativo()
    {
        var cotizacion = new CotizacionConDescuento(10m);

        Assert.Throws<ArgumentOutOfRangeException>(() =>
            cotizacion.CalcularTotal(-500m));
    }
}
