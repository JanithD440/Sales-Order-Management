using SalesOrder.API.Application.DTOs;

namespace SalesOrder.API.Application.Interfaces
{
    public interface IItemService
    {
        Task<IEnumerable<ItemDto>> GetAllItemsAsync();
    }
}