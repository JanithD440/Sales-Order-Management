using Microsoft.EntityFrameworkCore;
using SalesOrder.API.Domain.Entities;
using SalesOrder.API.Domain.Interfaces;
using SalesOrder.API.Infrastructure.Data;

namespace SalesOrder.API.Infrastructure.Repositories
{
    public class SalesOrderRepository : ISalesOrderRepository
    {
        private readonly AppDbContext _context;

        public SalesOrderRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<SalesOrderHeader>> GetAllWithClientAsync()
            => await _context.SalesOrders
                .Include(o => o.Client)
                .ToListAsync();

        public async Task<SalesOrderHeader?> GetByIdWithDetailsAsync(int id)
            => await _context.SalesOrders
                .Include(o => o.Client)
                .Include(o => o.SalesOrderLines)
                    .ThenInclude(l => l.Item)
                .FirstOrDefaultAsync(o => o.SalesOrderId == id);

        public async Task<SalesOrderHeader?> GetByIdWithLinesAsync(int id)
            => await _context.SalesOrders
                .Include(o => o.SalesOrderLines)
                .FirstOrDefaultAsync(o => o.SalesOrderId == id);

        public async Task AddAsync(SalesOrderHeader order)
            => await _context.SalesOrders.AddAsync(order);

        public void RemoveLines(IEnumerable<SalesOrderLine> lines)
            => _context.SalesOrderLines.RemoveRange(lines);

        public async Task SaveChangesAsync()
            => await _context.SaveChangesAsync();
    }
}