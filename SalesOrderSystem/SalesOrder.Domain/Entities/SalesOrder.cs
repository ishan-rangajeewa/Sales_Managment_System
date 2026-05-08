namespace SalesOrder.Domain.Entities
{
    public class SalesOrder
    {
        public int OrderId { get; set; }

        public int ClientId { get; set; }

        public string? InvoiceNo { get; set; }

        public DateTime? InvoiceDate { get; set; }

        public string? ReferenceNo { get; set; }

        public decimal TotalExcl { get; set; }

        public decimal TotalTax { get; set; }

        public decimal TotalIncl { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public Client Client { get; set; } = null!;

        public ICollection<SalesOrderLine> Lines { get; set; } = new List<SalesOrderLine>();
    }
}
