using SalesOrder.API.Application.DTOs;
using SalesOrder.API.Application.Interfaces;
using SalesOrder.API.Domain.Interfaces;

namespace SalesOrder.API.Application.Services
{
    public class ClientService : IClientService
    {
        private readonly IClientRepository _repository;

        public ClientService(IClientRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<ClientDto>> GetAllClientsAsync()
        {
            var clients = await _repository.GetAllAsync();
            return clients.Select(c => new ClientDto
            {
                ClientId = c.ClientId,
                CustomerName = c.CustomerName,
                Address1 = c.Address1,
                Address2 = c.Address2,
                Address3 = c.Address3,
                City = c.City,
                State = c.State,
                PostCode = c.PostCode
            });
        }

        public async Task<ClientDto?> GetClientByIdAsync(int id)
        {
            var client = await _repository.GetByIdAsync(id);
            if (client == null) return null;

            return new ClientDto
            {
                ClientId = client.ClientId,
                CustomerName = client.CustomerName,
                Address1 = client.Address1,
                Address2 = client.Address2,
                Address3 = client.Address3,
                City = client.City,
                State = client.State,
                PostCode = client.PostCode
            };
        }
    }
}