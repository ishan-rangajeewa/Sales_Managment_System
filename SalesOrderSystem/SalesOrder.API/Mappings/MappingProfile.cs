using AutoMapper;
using SalesOrder.Application.DTOs;
using SalesOrder.Domain.Entities;

namespace SalesOrder.API.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // ── Client ──
            CreateMap<Client, ClientDto>();
            CreateMap<CreateClientDto, Client>();
            CreateMap<UpdateClientDto, Client>()
                .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

            // ── Item ──
            CreateMap<Item, ItemDto>();
            CreateMap<CreateItemDto, Item>();
            CreateMap<UpdateItemDto, Item>()
                .ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));

            // ── SalesOrder ──
            CreateMap<Domain.Entities.SalesOrder, SalesOrderDto>()
                .ForMember(d => d.ClientName, o => o.MapFrom(s => s.Client.ClientName));

            // ── SalesOrderLine ──
            CreateMap<SalesOrderLine, SalesOrderLineDto>()
                .ForMember(d => d.ItemCode, o => o.MapFrom(s => s.Item != null ? s.Item.ItemCode : null))
                .ForMember(d => d.ItemDescription, o => o.MapFrom(s => s.Item != null ? s.Item.Description : null));
        }
    }
}
