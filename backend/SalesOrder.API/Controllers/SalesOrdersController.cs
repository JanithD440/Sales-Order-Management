using Microsoft.AspNetCore.Mvc;
using SalesOrder.API.Application.DTOs;
using SalesOrder.API.Application.Interfaces;

namespace SalesOrder.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SalesOrdersController : ControllerBase
    {
        private readonly ISalesOrderService _salesOrderService;

        public SalesOrdersController(ISalesOrderService salesOrderService)
        {
            _salesOrderService = salesOrderService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<SalesOrderDto>>> GetSalesOrders()
        {
            var orders = await _salesOrderService.GetAllSalesOrdersAsync();
            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<SalesOrderDto>> GetSalesOrder(int id)
        {
            var order = await _salesOrderService.GetSalesOrderByIdAsync(id);
            if (order == null) return NotFound();
            return Ok(order);
        }

        [HttpPost]
        public async Task<ActionResult<SalesOrderDto>> CreateSalesOrder(SalesOrderDto dto)
        {
            var created = await _salesOrderService.CreateSalesOrderAsync(dto);
            return CreatedAtAction(nameof(GetSalesOrder), new { id = created.SalesOrderId }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSalesOrder(int id, SalesOrderDto dto)
        {
            var success = await _salesOrderService.UpdateSalesOrderAsync(id, dto);
            if (!success) return NotFound();
            return NoContent();
        }
    }
}