using SalesOrder.Domain.Entities;

namespace SalesOrder.Application.Interfaces
{
    public interface IItemRepository
    {
        Task<IEnumerable<Item>> GetAllAsync(bool? activeOnly = null);
        Task<Item?> GetByIdAsync(int id);
        Task<Item?> GetByCodeAsync(string itemCode);
        Task<Item> CreateAsync(Item item);
        Task<Item> UpdateAsync(Item item);
        Task<bool> DeleteAsync(int id);
    }
}
