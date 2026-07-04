using SalesOrder.API.Domain.Entities;

namespace SalesOrder.API.Domain.Interfaces
{
    public interface ISalesOrderRepository
    {
        Task<IEnumerable<SalesOrderHeader>> GetAllWithClientAsync();
        Task<SalesOrderHeader?> GetByIdWithDetailsAsync(int id);
        Task<SalesOrderHeader?> GetByIdWithLinesAsync(int id);
        Task AddAsync(SalesOrderHeader order);
        void RemoveLines(IEnumerable<SalesOrderLine> lines);
        Task SaveChangesAsync();
    }
}