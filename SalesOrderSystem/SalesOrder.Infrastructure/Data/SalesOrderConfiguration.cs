using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace SalesOrder.Infrastructure.Data
{
    public class SalesOrderConfiguration : IEntityTypeConfiguration<Domain.Entities.SalesOrder>
    {
        public void Configure(EntityTypeBuilder<Domain.Entities.SalesOrder> builder)
        {
            builder.ToTable("SalesOrder");
            builder.HasKey(o => o.OrderId);
            builder.Property(o => o.OrderId).ValueGeneratedOnAdd();

            builder.Property(o => o.InvoiceNo).HasMaxLength(50);
            builder.Property(o => o.ReferenceNo).HasMaxLength(100);

            builder.Property(o => o.TotalExcl).HasPrecision(18, 4).HasDefaultValue(0m);
            builder.Property(o => o.TotalTax).HasPrecision(18, 4).HasDefaultValue(0m);
            builder.Property(o => o.TotalIncl).HasPrecision(18, 4).HasDefaultValue(0m);

            builder.Property(o => o.CreatedAt)
                   .HasDefaultValueSql("CURRENT_TIMESTAMP");

            // FK → Client  (ON DELETE RESTRICT)
            builder.HasOne(o => o.Client)
                   .WithMany(c => c.SalesOrders)
                   .HasForeignKey(o => o.ClientId)
                   .OnDelete(DeleteBehavior.Restrict)
                   .HasConstraintName("FK_SalesOrder_Client");

            builder.HasIndex(o => o.ClientId).HasDatabaseName("IX_SalesOrder_ClientId");
            builder.HasIndex(o => o.InvoiceDate).HasDatabaseName("IX_SalesOrder_InvoiceDate");
        }
    }
}
