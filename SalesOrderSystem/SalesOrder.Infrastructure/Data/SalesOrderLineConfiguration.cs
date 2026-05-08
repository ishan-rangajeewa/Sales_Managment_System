using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SalesOrder.Domain.Entities;

namespace SalesOrder.Infrastructure.Data
{
    public class SalesOrderLineConfiguration : IEntityTypeConfiguration<SalesOrderLine>
    {
        public void Configure(EntityTypeBuilder<SalesOrderLine> builder)
        {
            builder.ToTable("SalesOrderLine");
            builder.HasKey(l => l.LineId);
            builder.Property(l => l.LineId).ValueGeneratedOnAdd();

            builder.Property(l => l.Note).HasMaxLength(500);

            builder.Property(l => l.Quantity).HasPrecision(18, 4).HasDefaultValue(0m);
            builder.Property(l => l.Price).HasPrecision(18, 4).HasDefaultValue(0m);
            builder.Property(l => l.TaxRate).HasPrecision(8, 4).HasDefaultValue(0m);
            builder.Property(l => l.ExclAmount).HasPrecision(18, 4).HasDefaultValue(0m);
            builder.Property(l => l.TaxAmount).HasPrecision(18, 4).HasDefaultValue(0m);
            builder.Property(l => l.InclAmount).HasPrecision(18, 4).HasDefaultValue(0m);

            builder.Property(l => l.LineOrder).HasDefaultValue(0);

            // FK → SalesOrder  (ON DELETE CASCADE)
            builder.HasOne(l => l.SalesOrder)
                   .WithMany(o => o.Lines)
                   .HasForeignKey(l => l.OrderId)
                   .OnDelete(DeleteBehavior.Cascade)
                   .HasConstraintName("FK_SalesOrderLine_Order");

            // FK → Item  (ON DELETE SET NULL)
            builder.HasOne(l => l.Item)
                   .WithMany(i => i.SalesOrderLines)
                   .HasForeignKey(l => l.ItemId)
                   .IsRequired(false)
                   .OnDelete(DeleteBehavior.SetNull)
                   .HasConstraintName("FK_SalesOrderLine_Item");

            builder.HasIndex(l => l.OrderId).HasDatabaseName("IX_SalesOrderLine_OrderId");
            builder.HasIndex(l => l.ItemId).HasDatabaseName("IX_SalesOrderLine_ItemId");
        }
    }
}
