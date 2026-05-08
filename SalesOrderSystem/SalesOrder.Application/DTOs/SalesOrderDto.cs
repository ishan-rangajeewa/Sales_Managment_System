namespace SalesOrder.Application.DTOs
{
    // ── Read ──
    public class SalesOrderDto
    {
        public int OrderId { get; set; }
        public int ClientId { get; set; }
        public string ClientName { get; set; } = string.Empty;
        public string? InvoiceNo { get; set; }
        public DateTime? InvoiceDate { get; set; }
        public string? ReferenceNo { get; set; }
        public decimal TotalExcl { get; set; }
        public decimal TotalTax { get; set; }
        public decimal TotalIncl { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<SalesOrderLineDto> Lines { get; set; } = new();
    }

    public class SalesOrderLineDto
    {
        public int LineId { get; set; }
        public int? ItemId { get; set; }
        public string? ItemCode { get; set; }
        public string? ItemDescription { get; set; }
        public string? Note { get; set; }
        public decimal Quantity { get; set; }
        public decimal Price { get; set; }
        public decimal TaxRate { get; set; }
        public decimal ExclAmount { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal InclAmount { get; set; }
        public int LineOrder { get; set; }
    }

    // ── Create ──
    public class CreateSalesOrderDto
    {
        public int ClientId { get; set; }
        public string? InvoiceNo { get; set; }
        public DateTime? InvoiceDate { get; set; }
        public string? ReferenceNo { get; set; }
        public List<CreateSalesOrderLineDto> Lines { get; set; } = new();
    }

    public class CreateSalesOrderLineDto
    {
        public int? ItemId { get; set; }
        public string? Note { get; set; }
        public decimal Quantity { get; set; }
        public decimal Price { get; set; }
        public decimal TaxRate { get; set; }
        public int LineOrder { get; set; }
    }

    // ── Update ──
    public class UpdateSalesOrderDto
    {
        public int ClientId { get; set; }
        public string? InvoiceNo { get; set; }
        public DateTime? InvoiceDate { get; set; }
        public string? ReferenceNo { get; set; }
        public List<UpdateSalesOrderLineDto> Lines { get; set; } = new();
    }

    public class UpdateSalesOrderLineDto
    {
        public int? LineId { get; set; }   // null = new line
        public int? ItemId { get; set; }
        public string? Note { get; set; }
        public decimal Quantity { get; set; }
        public decimal Price { get; set; }
        public decimal TaxRate { get; set; }
        public int LineOrder { get; set; }
    }
}
