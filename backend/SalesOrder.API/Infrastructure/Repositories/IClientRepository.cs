using SalesOrder.API.Domain.Entities;

namespace SalesOrder.API.Domain.Interfaces
{
    public interface IClientRepository
    {
        Task<IEnumerable<Client>> GetAllAsync();
        Task<Client?> GetByIdAsync(int id);
    }
}