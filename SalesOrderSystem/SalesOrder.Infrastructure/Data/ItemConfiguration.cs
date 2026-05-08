using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SalesOrder.Domain.Entities;

namespace SalesOrder.Infrastructure.Data
{
    public class ItemConfiguration : IEntityTypeConfiguration<Item>
    {
        public void Configure(EntityTypeBuilder<Item> builder)
        {
            builder.ToTable("Item");
            builder.HasKey(i => i.ItemId);
            builder.Property(i => i.ItemId).ValueGeneratedOnAdd();

            builder.Property(i => i.ItemCode)
                   .IsRequired()
                   .HasMaxLength(50);

            builder.HasIndex(i => i.ItemCode)
                   .IsUnique()
                   .HasDatabaseName("UQ_Item_ItemCode");

            builder.Property(i => i.Description)
                   .IsRequired()
                   .HasMaxLength(300);

            builder.HasIndex(i => i.Description)
                   .HasDatabaseName("IX_Item_Description");

            builder.Property(i => i.Price)
                   .HasPrecision(18, 2)
                   .HasDefaultValue(0.00m);

            builder.Property(i => i.IsActive)
                   .HasDefaultValue(true);

            builder.Property(i => i.CreatedAt)
                   .HasDefaultValueSql("CURRENT_TIMESTAMP");
        }
    }
}
