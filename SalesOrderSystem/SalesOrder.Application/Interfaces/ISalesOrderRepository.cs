using SalesOrder.Domain.Entities;

namespace SalesOrder.Application.Interfaces
{
    public interface ISalesOrderRepository
    {
        Task<IEnumerable<Domain.Entities.SalesOrder>> GetAllAsync();
        Task<Domain.Entities.SalesOrder?> GetByIdAsync(int id);
        Task<Domain.Entities.SalesOrder> CreateAsync(Domain.Entities.SalesOrder order);
        Task<Domain.Entities.SalesOrder> UpdateAsync(Domain.Entities.SalesOrder order);
        Task<bool> DeleteAsync(int id);
    }
}
