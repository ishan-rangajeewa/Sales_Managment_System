using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SalesOrder.Domain.Entities;

namespace SalesOrder.Infrastructure.Data
{
    public class ClientConfiguration : IEntityTypeConfiguration<Client>
    {
        public void Configure(EntityTypeBuilder<Client> builder)
        {
            builder.ToTable("Client");
            builder.HasKey(c => c.ClientId);
            builder.Property(c => c.ClientId).ValueGeneratedOnAdd();

            builder.Property(c => c.ClientName)
                   .IsRequired()
                   .HasMaxLength(150);

            builder.Property(c => c.Address1).HasMaxLength(200);
            builder.Property(c => c.Address2).HasMaxLength(200);
            builder.Property(c => c.Address3).HasMaxLength(200);
            builder.Property(c => c.Suburb).HasMaxLength(100);
            builder.Property(c => c.State).HasMaxLength(100);
            builder.Property(c => c.PostCode).HasMaxLength(20);

            builder.Property(c => c.CreatedAt)
                   .HasDefaultValueSql("CURRENT_TIMESTAMP");
        }
    }
}
