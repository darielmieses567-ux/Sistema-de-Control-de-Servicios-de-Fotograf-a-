using System.ComponentModel.DataAnnotations;

namespace API.DTOs;

public class FotografoDto
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(100)]
    public string Nombre { get; set; } = string.Empty;

    [Required(ErrorMessage = "El apellido es obligatorio.")]
    [StringLength(100)]
    public string Apellido { get; set; } = string.Empty;

    [StringLength(100)]
    public string? Especialidad { get; set; }

    [StringLength(20)]
    public string? Telefono { get; set; }
}
