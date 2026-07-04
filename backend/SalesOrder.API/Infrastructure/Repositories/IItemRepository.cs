using SalesOrder.API.Domain.Entities;

namespace SalesOrder.API.Domain.Interfaces
{
    public interface IItemRepository
    {
        Task<IEnumerable<Item>> GetAllAsync();
        Task<Item?> GetByIdAsync(int id);
    }
}