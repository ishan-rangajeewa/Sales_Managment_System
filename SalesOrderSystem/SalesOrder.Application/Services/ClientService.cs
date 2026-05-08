using AutoMapper;
using SalesOrder.Application.DTOs;
using SalesOrder.Application.Interfaces;
using SalesOrder.Domain.Entities;

namespace SalesOrder.Application.Services
{
    public class ClientService
    {
        private readonly IClientRepository _repo;
        private readonly IMapper _mapper;

        public ClientService(IClientRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        public async Task<IEnumerable<ClientDto>> GetAllAsync()
        {
            var clients = await _repo.GetAllAsync();
            return _mapper.Map<IEnumerable<ClientDto>>(clients);
        }

        public async Task<ClientDto?> GetByIdAsync(int id)
        {
            var client = await _repo.GetByIdAsync(id);
            return client is null ? null : _mapper.Map<ClientDto>(client);
        }

        public async Task<ClientDto> CreateAsync(CreateClientDto dto)
        {
            var entity = _mapper.Map<Client>(dto);
            var created = await _repo.CreateAsync(entity);
            return _mapper.Map<ClientDto>(created);
        }

        public async Task<ClientDto?> UpdateAsync(int id, UpdateClientDto dto)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing is null) return null;

            _mapper.Map(dto, existing);
            var updated = await _repo.UpdateAsync(existing);
            return _mapper.Map<ClientDto>(updated);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repo.DeleteAsync(id);
        }
    }
}
