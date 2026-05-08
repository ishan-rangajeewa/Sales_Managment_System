using Microsoft.EntityFrameworkCore;
using SalesOrder.Application.Interfaces;
using SalesOrder.Domain.Entities;
using SalesOrder.Infrastructure.Data;

namespace SalesOrder.Infrastructure.Repositories
{
    public class ItemRepository : IItemRepository
    {
        private readonly AppDbContext _db;

        public ItemRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<IEnumerable<Item>> GetAllAsync(bool? activeOnly = null)
        {
            var query = _db.Items.AsQueryable();

            if (activeOnly == true)
                query = query.Where(i => i.IsActive);

            return await query
                        .OrderBy(i => i.ItemCode)
                        .AsNoTracking()
                        .ToListAsync();
        }

        public async Task<Item?> GetByIdAsync(int id)
        {
            return await _db.Items.FindAsync(id);
        }

        public async Task<Item?> GetByCodeAsync(string itemCode)
        {
            return await _db.Items
                            .FirstOrDefaultAsync(i => i.ItemCode == itemCode);
        }

        public async Task<Item> CreateAsync(Item item)
        {
            _db.Items.Add(item);
            await _db.SaveChangesAsync();
            return item;
        }

        public async Task<Item> UpdateAsync(Item item)
        {
            _db.Items.Update(item);
            await _db.SaveChangesAsync();
            return item;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var entity = await _db.Items.FindAsync(id);
            if (entity is null) return false;

            _db.Items.Remove(entity);
            await _db.SaveChangesAsync();
            return true;
        }
    }
}
