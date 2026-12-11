using Fotografia.Domain.Entities;

namespace Fotografia.Domain.Precios;

// ABSTRACCIÓN: representa una regla general de cálculo de precio.
// CONSTRUCTOR: inicializa el nombre de la política de cotización.
public abstract class PoliticaCotizacion
{
    protected PoliticaCotizacion(string nombre)
    {
        Nombre = nombre;
    }

    public string Nombre { get; }

    // MÉTODO ABSTRACTO: las clases hijas tienen que implementarlo.
    public abstract decimal CalcularTotal(decimal precioBase);
}

// HERENCIA: esta clase concreta desarrolla la regla del precio normal.
public sealed class CotizacionNormal : PoliticaCotizacion
{
    public CotizacionNormal() : base("Precio normal") { }

    public override decimal CalcularTotal(decimal precioBase)
    {
        if (precioBase < 0m) throw new ArgumentOutOfRangeException(nameof(precioBase));
        return decimal.Round(precioBase, 2);
    }
}

// HERENCIA + POLIMORFISMO: calcula según la política de descuento.
public sealed class CotizacionConDescuento : PoliticaCotizacion
{
    public CotizacionConDescuento(decimal descuentoPorcentaje) : base("Precio con descuento")
    {
        if (descuentoPorcentaje < 0m || descuentoPorcentaje > 100m)
            throw new ArgumentOutOfRangeException(nameof(descuentoPorcentaje));
        DescuentoPorcentaje = descuentoPorcentaje;
    }

    public decimal DescuentoPorcentaje { get; }

    public override decimal CalcularTotal(decimal precioBase)
    {
        if (precioBase < 0m) throw new ArgumentOutOfRangeException(nameof(precioBase));
        return decimal.Round(precioBase * (1m - DescuentoPorcentaje / 100m), 2);
    }
}

public sealed class CotizadorPaquetes
{
    // SOBRECARGA #1: recibe solo el paquete.
    public decimal Calcular(Paquete paquete)
    {
        ArgumentNullException.ThrowIfNull(paquete);
        PoliticaCotizacion politica = new CotizacionNormal();
        return politica.CalcularTotal(paquete.Precio);
    }

    // SOBRECARGA #2: mismo nombre, parámetros diferentes.
    public decimal Calcular(Paquete paquete, decimal descuentoPorcentaje)
    {
        ArgumentNullException.ThrowIfNull(paquete);
        PoliticaCotizacion politica = new CotizacionConDescuento(descuentoPorcentaje);
        return politica.CalcularTotal(paquete.Precio);
    }
}
