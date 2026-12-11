using Fotografia.Domain.Entities;
using Fotografia.Domain.Repository;

namespace Fotografia.Infrastructure.Services
{
    public class ClienteService
    {
        private readonly IClienteRepository _clienteRepository;
        private readonly ISesionRepository _sesionRepository;

        public ClienteService(IClienteRepository clienteRepository, ISesionRepository sesionRepository)
        {
            _clienteRepository = clienteRepository;
            _sesionRepository = sesionRepository;
        }

        public async Task<List<Cliente>> ObtenerClientesAsync()
        {
            return await _clienteRepository.ObtenerTodosAsync();
        }

        public async Task<Cliente?> ObtenerClientePorIdAsync(int id)
        {
            return await _clienteRepository.ObtenerPorIdAsync(id);
        }

        public async Task RegistrarClienteAsync(Cliente cliente)
        {
            if (cliente == null)
                throw new ArgumentNullException(nameof(cliente));

            NormalizarYValidar(cliente);

            if (cliente.Correo != null && await _clienteRepository.ExisteCorreoAsync(cliente.Correo))
                throw new InvalidOperationException("Ya existe un cliente con ese correo.");

            if (cliente.Telefono != null && await _clienteRepository.ExisteTelefonoAsync(cliente.Telefono))
                throw new InvalidOperationException("Ya existe un cliente con ese teléfono.");

            await _clienteRepository.AgregarAsync(cliente);
        }

        public async Task ActualizarClienteAsync(int id, Cliente datos)
        {
            if (datos == null)
                throw new ArgumentNullException(nameof(datos));

            var existente = await _clienteRepository.ObtenerPorIdAsync(id);
            if (existente == null)
                throw new KeyNotFoundException("Cliente no encontrado.");

            NormalizarYValidar(datos);

            // Ignoramos al propio cliente al comprobar que correo y teléfono sean únicos.
            var clientes = await _clienteRepository.ObtenerTodosAsync();
            bool correoDuplicado = datos.Correo != null && clientes.Any(c =>
                c.Id != id && c.Correo != null &&
                string.Equals(c.Correo.Trim(), datos.Correo, StringComparison.OrdinalIgnoreCase));
            if (correoDuplicado)
                throw new InvalidOperationException("Ya existe otro cliente con ese correo.");

            bool telefonoDuplicado = datos.Telefono != null && clientes.Any(c =>
                c.Id != id && c.Telefono != null && c.Telefono.Trim() == datos.Telefono);
            if (telefonoDuplicado)
                throw new InvalidOperationException("Ya existe otro cliente con ese teléfono.");

            existente.Nombre = datos.Nombre;
            existente.Apellido = datos.Apellido;
            existente.Telefono = datos.Telefono;
            existente.Correo = datos.Correo;
            await _clienteRepository.ActualizarAsync(existente);
        }

        public async Task EliminarClienteAsync(int id)
        {
            var cliente = await _clienteRepository.ObtenerPorIdAsync(id);
            if (cliente == null)
                throw new KeyNotFoundException("Cliente no encontrado.");

            if (!cliente.Archivado)
            {
                cliente.Archivado = true;
                await _clienteRepository.ActualizarAsync(cliente);
            }
        }

        public async Task RestaurarClienteAsync(int id)
        {
            var cliente = await _clienteRepository.ObtenerPorIdAsync(id);
            if (cliente == null)
                throw new KeyNotFoundException("Cliente no encontrado.");

            if (cliente.Archivado)
            {
                cliente.Archivado = false;
                await _clienteRepository.ActualizarAsync(cliente);
            }
        }

        private static void NormalizarYValidar(Cliente cliente)
        {
            cliente.Nombre = cliente.Nombre?.Trim() ?? string.Empty;
            cliente.Apellido = cliente.Apellido?.Trim() ?? string.Empty;
            cliente.Telefono = string.IsNullOrWhiteSpace(cliente.Telefono)
                ? null : cliente.Telefono.Trim();
            cliente.Correo = string.IsNullOrWhiteSpace(cliente.Correo)
                ? null : cliente.Correo.Trim().ToLowerInvariant();

            if (cliente.Nombre.Length == 0 || cliente.Apellido.Length == 0)
                throw new ArgumentException("El nombre y el apellido son obligatorios.");
            if (cliente.Nombre.Length > 100 || cliente.Apellido.Length > 100)
                throw new ArgumentException("Nombre y apellido deben tener como máximo 100 caracteres.");
            if (cliente.Telefono?.Length > 20)
                throw new ArgumentException("El teléfono debe tener como máximo 20 caracteres.");
            if (cliente.Correo?.Length > 150)
                throw new ArgumentException("El correo debe tener como máximo 150 caracteres.");
            if (cliente.Telefono == null && cliente.Correo == null)
                throw new ArgumentException("Debe proporcionar un correo o teléfono.");
            if (cliente.Correo != null &&
                !new System.ComponentModel.DataAnnotations.EmailAddressAttribute().IsValid(cliente.Correo))
                throw new ArgumentException("El correo electrónico no tiene un formato válido.");
        }
    }
}
