using AutoMapper;
using SalesOrder.Application.DTOs;
using SalesOrder.Application.Interfaces;
using SalesOrder.Domain.Entities;

namespace SalesOrder.Application.Services
{
    public class ItemService
    {
        private readonly IItemRepository _repo;
        private readonly IMapper _mapper;

        public ItemService(IItemRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        public async Task<IEnumerable<ItemDto>> GetAllAsync(bool? activeOnly = null)
        {
            var items = await _repo.GetAllAsync(activeOnly);
            return _mapper.Map<IEnumerable<ItemDto>>(items);
        }

        public async Task<ItemDto?> GetByIdAsync(int id)
        {
            var item = await _repo.GetByIdAsync(id);
            return item is null ? null : _mapper.Map<ItemDto>(item);
        }

        public async Task<ItemDto> CreateAsync(CreateItemDto dto)
        {
            var entity = _mapper.Map<Item>(dto);
            var created = await _repo.CreateAsync(entity);
            return _mapper.Map<ItemDto>(created);
        }

        public async Task<ItemDto?> UpdateAsync(int id, UpdateItemDto dto)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing is null) return null;

            _mapper.Map(dto, existing);
            var updated = await _repo.UpdateAsync(existing);
            return _mapper.Map<ItemDto>(updated);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repo.DeleteAsync(id);
        }
    }
}
