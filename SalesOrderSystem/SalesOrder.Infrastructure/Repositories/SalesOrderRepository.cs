using Microsoft.EntityFrameworkCore;
using SalesOrder.Application.Interfaces;
using SalesOrder.Domain.Entities;
using SalesOrder.Infrastructure.Data;

namespace SalesOrder.Infrastructure.Repositories
{
    public class SalesOrderRepository : ISalesOrderRepository
    {
        private readonly AppDbContext _db;

        public SalesOrderRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<IEnumerable<Domain.Entities.SalesOrder>> GetAllAsync()
        {
            return await _db.SalesOrders
                            .Include(o => o.Client)
                            .Include(o => o.Lines)
                                .ThenInclude(l => l.Item)
                            .OrderByDescending(o => o.CreatedAt)
                            .AsNoTracking()
                            .ToListAsync();
        }

        public async Task<Domain.Entities.SalesOrder?> GetByIdAsync(int id)
        {
            return await _db.SalesOrders
                            .Include(o => o.Client)
                            .Include(o => o.Lines.OrderBy(l => l.LineOrder))
                                .ThenInclude(l => l.Item)
                            .FirstOrDefaultAsync(o => o.OrderId == id);
        }

        public async Task<Domain.Entities.SalesOrder> CreateAsync(Domain.Entities.SalesOrder order)
        {
            _db.SalesOrders.Add(order);
            await _db.SaveChangesAsync();
            return order;
        }

        public async Task<Domain.Entities.SalesOrder> UpdateAsync(Domain.Entities.SalesOrder order)
        {
            // Remove old lines that are no longer in the collection
            var existingLineIds = order.Lines
                .Where(l => l.LineId > 0)
                .Select(l => l.LineId)
                .ToHashSet();

            var oldLines = await _db.SalesOrderLines
                .Where(l => l.OrderId == order.OrderId)
                .ToListAsync();

            foreach (var oldLine in oldLines)
            {
                if (!existingLineIds.Contains(oldLine.LineId))
                    _db.SalesOrderLines.Remove(oldLine);
            }

            _db.SalesOrders.Update(order);
            await _db.SaveChangesAsync();
            return order;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var entity = await _db.SalesOrders.FindAsync(id);
            if (entity is null) return false;

            _db.SalesOrders.Remove(entity);
            await _db.SaveChangesAsync();
            return true;
        }
    }
}
