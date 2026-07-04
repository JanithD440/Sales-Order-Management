using Microsoft.EntityFrameworkCore;
using SalesOrder.API.Domain.Entities;
using SalesOrder.API.Domain.Interfaces;
using SalesOrder.API.Infrastructure.Data;

namespace SalesOrder.API.Infrastructure.Repositories
{
    public class ItemRepository : IItemRepository
    {
        private readonly AppDbContext _context;

        public ItemRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Item>> GetAllAsync()
            => await _context.Items.ToListAsync();

        public async Task<Item?> GetByIdAsync(int id)
            => await _context.Items.FindAsync(id);
    }
}