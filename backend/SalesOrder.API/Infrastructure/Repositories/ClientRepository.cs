using Microsoft.EntityFrameworkCore;
using SalesOrder.API.Domain.Entities;
using SalesOrder.API.Domain.Interfaces;
using SalesOrder.API.Infrastructure.Data;

namespace SalesOrder.API.Infrastructure.Repositories
{
    public class ClientRepository : IClientRepository
    {
        private readonly AppDbContext _context;

        public ClientRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Client>> GetAllAsync()
            => await _context.Clients.ToListAsync();

        public async Task<Client?> GetByIdAsync(int id)
            => await _context.Clients.FindAsync(id);
    }
}