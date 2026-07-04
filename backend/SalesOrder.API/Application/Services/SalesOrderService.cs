using SalesOrder.API.Application.DTOs;
using SalesOrder.API.Application.Interfaces;
using SalesOrder.API.Domain.Entities;
using SalesOrder.API.Domain.Interfaces;

namespace SalesOrder.API.Application.Services
{
    public class SalesOrderService : ISalesOrderService
    {
        private readonly ISalesOrderRepository _repository;

        public SalesOrderService(ISalesOrderRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<SalesOrderDto>> GetAllSalesOrdersAsync()
        {
            var orders = await _repository.GetAllWithClientAsync();
            return orders.Select(o => new SalesOrderDto
            {
                SalesOrderId = o.SalesOrderId,
                ClientId = o.ClientId,
                CustomerName = o.Client != null ? o.Client.CustomerName : null,
                InvoiceNo = o.InvoiceNo,
                InvoiceDate = o.InvoiceDate,
                ReferenceNo = o.ReferenceNo,
                TotalExcl = o.TotalExcl,
                TotalTax = o.TotalTax,
                TotalIncl = o.TotalIncl
            });
        }

        public async Task<SalesOrderDto?> GetSalesOrderByIdAsync(int id)
        {
            var order = await _repository.GetByIdWithDetailsAsync(id);
            if (order == null) return null;

            return new SalesOrderDto
            {
                SalesOrderId = order.SalesOrderId,
                ClientId = order.ClientId,
                CustomerName = order.Client?.CustomerName,
                Address1 = order.Client?.Address1,
                Address2 = order.Client?.Address2,
                Address3 = order.Client?.Address3,
                City = order.Client?.City,
                State = order.Client?.State,
                PostCode = order.Client?.PostCode,
                InvoiceNo = order.InvoiceNo,
                InvoiceDate = order.InvoiceDate,
                ReferenceNo = order.ReferenceNo,
                TotalExcl = order.TotalExcl,
                TotalTax = order.TotalTax,
                TotalIncl = order.TotalIncl,
                Lines = order.SalesOrderLines?.Select(l => new SalesOrderLineDto
                {
                    SalesOrderLineId = l.SalesOrderLineId,
                    ItemId = l.ItemId,
                    ItemCode = l.Item?.ItemCode,
                    Description = l.Item?.Description,
                    Note = l.Note,
                    Quantity = l.Quantity,
                    Price = l.Price,
                    TaxRate = l.TaxRate,
                    ExclAmount = l.ExclAmount,
                    TaxAmount = l.TaxAmount,
                    InclAmount = l.InclAmount
                }).ToList() ?? new List<SalesOrderLineDto>()
            };
        }

        public async Task<SalesOrderDto> CreateSalesOrderAsync(SalesOrderDto dto)
        {
            var order = new SalesOrderHeader
            {
                ClientId = dto.ClientId,
                InvoiceNo = dto.InvoiceNo,
                InvoiceDate = dto.InvoiceDate,
                ReferenceNo = dto.ReferenceNo,
                TotalExcl = dto.TotalExcl,
                TotalTax = dto.TotalTax,
                TotalIncl = dto.TotalIncl,
                CreatedDate = DateTime.Now,
                SalesOrderLines = dto.Lines.Select(l => new SalesOrderLine
                {
                    ItemId = l.ItemId,
                    Note = l.Note,
                    Quantity = l.Quantity,
                    Price = l.Price,
                    TaxRate = l.TaxRate,
                    ExclAmount = l.ExclAmount,
                    TaxAmount = l.TaxAmount,
                    InclAmount = l.InclAmount
                }).ToList()
            };

            await _repository.AddAsync(order);
            await _repository.SaveChangesAsync();

            dto.SalesOrderId = order.SalesOrderId;
            return dto;
        }

        public async Task<bool> UpdateSalesOrderAsync(int id, SalesOrderDto dto)
        {
            var order = await _repository.GetByIdWithLinesAsync(id);
            if (order == null) return false;

            order.ClientId = dto.ClientId;
            order.InvoiceNo = dto.InvoiceNo;
            order.InvoiceDate = dto.InvoiceDate;
            order.ReferenceNo = dto.ReferenceNo;
            order.TotalExcl = dto.TotalExcl;
            order.TotalTax = dto.TotalTax;
            order.TotalIncl = dto.TotalIncl;

            if (order.SalesOrderLines != null)
                _repository.RemoveLines(order.SalesOrderLines);

            order.SalesOrderLines = dto.Lines.Select(l => new SalesOrderLine
            {
                ItemId = l.ItemId,
                Note = l.Note,
                Quantity = l.Quantity,
                Price = l.Price,
                TaxRate = l.TaxRate,
                ExclAmount = l.ExclAmount,
                TaxAmount = l.TaxAmount,
                InclAmount = l.InclAmount
            }).ToList();

            await _repository.SaveChangesAsync();
            return true;
        }
    }
}