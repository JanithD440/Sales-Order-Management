namespace SalesOrder.API.Domain.Entities
{
    public class Item
    {
        public int ItemId { get; set; }
        public string ItemCode { get; set; }
        public string Description { get; set; }
        public decimal Price { get; set; }

        public ICollection<SalesOrderLine>? SalesOrderLines { get; set; }
    }
}