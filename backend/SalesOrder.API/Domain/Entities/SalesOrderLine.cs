namespace SalesOrder.API.Domain.Entities
{
    public class SalesOrderLine
    {
        public int SalesOrderLineId { get; set; }

        public int SalesOrderId { get; set; }
        public SalesOrderHeader? SalesOrder { get; set; }

        public int ItemId { get; set; }
        public Item? Item { get; set; }

        public string? Note { get; set; }
        public decimal Quantity { get; set; }
        public decimal Price { get; set; }
        public decimal TaxRate { get; set; }
        public decimal ExclAmount { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal InclAmount { get; set; }
    }
}