using SalesOrder.API.Application.DTOs;

namespace SalesOrder.API.Application.Interfaces
{
    public interface IClientService
    {
        Task<IEnumerable<ClientDto>> GetAllClientsAsync();
        Task<ClientDto?> GetClientByIdAsync(int id);
    }
}