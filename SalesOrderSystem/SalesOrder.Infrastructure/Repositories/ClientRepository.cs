using Microsoft.EntityFrameworkCore;
using SalesOrder.Application.Interfaces;
using SalesOrder.Domain.Entities;
using SalesOrder.Infrastructure.Data;

namespace SalesOrder.Infrastructure.Repositories
{
    public class ClientRepository : IClientRepository
    {
        private readonly AppDbContext _db;

        public ClientRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<IEnumerable<Client>> GetAllAsync()
        {
            return await _db.Clients
                            .OrderBy(c => c.ClientName)
                            .AsNoTracking()
                            .ToListAsync();
        }

        public async Task<Client?> GetByIdAsync(int id)
        {
            return await _db.Clients.FindAsync(id);
        }

        public async Task<Client> CreateAsync(Client client)
        {
            _db.Clients.Add(client);
            await _db.SaveChangesAsync();
            return client;
        }

        public async Task<Client> UpdateAsync(Client client)
        {
            _db.Clients.Update(client);
            await _db.SaveChangesAsync();
            return client;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var entity = await _db.Clients.FindAsync(id);
            if (entity is null) return false;

            _db.Clients.Remove(entity);
            await _db.SaveChangesAsync();
            return true;
        }
    }
}
