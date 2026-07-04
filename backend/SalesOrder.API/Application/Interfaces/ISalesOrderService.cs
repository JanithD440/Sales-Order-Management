using SalesOrder.API.Application.DTOs;

namespace SalesOrder.API.Application.Interfaces
{
    public interface ISalesOrderService
    {
        Task<IEnumerable<SalesOrderDto>> GetAllSalesOrdersAsync();
        Task<SalesOrderDto?> GetSalesOrderByIdAsync(int id);
        Task<SalesOrderDto> CreateSalesOrderAsync(SalesOrderDto dto);
        Task<bool> UpdateSalesOrderAsync(int id, SalesOrderDto dto);
    }
}