using SalesOrder.API.Application.DTOs;
using SalesOrder.API.Application.Interfaces;
using SalesOrder.API.Domain.Interfaces;

namespace SalesOrder.API.Application.Services
{
    public class ItemService : IItemService
    {
        private readonly IItemRepository _repository;

        public ItemService(IItemRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<ItemDto>> GetAllItemsAsync()
        {
            var items = await _repository.GetAllAsync();
            return items.Select(i => new ItemDto
            {
                ItemId = i.ItemId,
                ItemCode = i.ItemCode,
                Description = i.Description,
                Price = i.Price
            });
        }
    }
}