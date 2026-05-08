using AutoMapper;
using SalesOrder.Application.DTOs;
using SalesOrder.Application.Interfaces;
using SalesOrder.Domain.Entities;

namespace SalesOrder.Application.Services
{
    public class SalesOrderService
    {
        private readonly ISalesOrderRepository _repo;
        private readonly IMapper _mapper;

        public SalesOrderService(ISalesOrderRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        public async Task<IEnumerable<SalesOrderDto>> GetAllAsync()
        {
            var orders = await _repo.GetAllAsync();
            return _mapper.Map<IEnumerable<SalesOrderDto>>(orders);
        }

        public async Task<SalesOrderDto?> GetByIdAsync(int id)
        {
            var order = await _repo.GetByIdAsync(id);
            return order is null ? null : _mapper.Map<SalesOrderDto>(order);
        }

        public async Task<SalesOrderDto> CreateAsync(CreateSalesOrderDto dto)
        {
            var order = new Domain.Entities.SalesOrder
            {
                ClientId = dto.ClientId,
                InvoiceNo = dto.InvoiceNo,
                InvoiceDate = dto.InvoiceDate,
                ReferenceNo = dto.ReferenceNo
            };

            foreach (var lineDto in dto.Lines)
            {
                var line = new SalesOrderLine
                {
                    ItemId = lineDto.ItemId,
                    Note = lineDto.Note,
                    Quantity = lineDto.Quantity,
                    Price = lineDto.Price,
                    TaxRate = lineDto.TaxRate,
                    LineOrder = lineDto.LineOrder
                };

                // Server-side amount calculation
                line.ExclAmount = Math.Round(line.Quantity * line.Price, 4);
                line.TaxAmount = Math.Round(line.ExclAmount * line.TaxRate / 100m, 4);
                line.InclAmount = line.ExclAmount + line.TaxAmount;

                order.Lines.Add(line);
            }

            // Compute order totals
            order.TotalExcl = order.Lines.Sum(l => l.ExclAmount);
            order.TotalTax = order.Lines.Sum(l => l.TaxAmount);
            order.TotalIncl = order.Lines.Sum(l => l.InclAmount);

            var created = await _repo.CreateAsync(order);

            // Re-fetch to get navigation properties populated
            var full = await _repo.GetByIdAsync(created.OrderId);
            return _mapper.Map<SalesOrderDto>(full!);
        }

        public async Task<SalesOrderDto?> UpdateAsync(int id, UpdateSalesOrderDto dto)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing is null) return null;

            existing.ClientId = dto.ClientId;
            existing.InvoiceNo = dto.InvoiceNo;
            existing.InvoiceDate = dto.InvoiceDate;
            existing.ReferenceNo = dto.ReferenceNo;

            // Rebuild lines: remove old, add new
            existing.Lines.Clear();

            foreach (var lineDto in dto.Lines)
            {
                var line = new SalesOrderLine
                {
                    ItemId = lineDto.ItemId,
                    Note = lineDto.Note,
                    Quantity = lineDto.Quantity,
                    Price = lineDto.Price,
                    TaxRate = lineDto.TaxRate,
                    LineOrder = lineDto.LineOrder
                };

                line.ExclAmount = Math.Round(line.Quantity * line.Price, 4);
                line.TaxAmount = Math.Round(line.ExclAmount * line.TaxRate / 100m, 4);
                line.InclAmount = line.ExclAmount + line.TaxAmount;

                existing.Lines.Add(line);
            }

            existing.TotalExcl = existing.Lines.Sum(l => l.ExclAmount);
            existing.TotalTax = existing.Lines.Sum(l => l.TaxAmount);
            existing.TotalIncl = existing.Lines.Sum(l => l.InclAmount);

            var updated = await _repo.UpdateAsync(existing);

            var full = await _repo.GetByIdAsync(updated.OrderId);
            return _mapper.Map<SalesOrderDto>(full!);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repo.DeleteAsync(id);
        }
    }
}
