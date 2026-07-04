using Microsoft.EntityFrameworkCore;
using SalesOrder.API.Domain.Entities;

namespace SalesOrder.API.Infrastructure.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Client> Clients { get; set; }
        public DbSet<Item> Items { get; set; }
        public DbSet<SalesOrderHeader> SalesOrders { get; set; }
        public DbSet<SalesOrderLine> SalesOrderLines { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Explicitly define primary keys (class names don't match property name convention)
            modelBuilder.Entity<SalesOrderHeader>().HasKey(s => s.SalesOrderId);

            // Table names match existing DB tables exactly
            modelBuilder.Entity<Client>().ToTable("Clients");
            modelBuilder.Entity<Item>().ToTable("Items");
            modelBuilder.Entity<SalesOrderHeader>().ToTable("SalesOrders");
            modelBuilder.Entity<SalesOrderLine>().ToTable("SalesOrderLines");

            // Decimal precision (avoid EF Core warnings)
            modelBuilder.Entity<Item>()
                .Property(i => i.Price).HasColumnType("decimal(18,2)");

            modelBuilder.Entity<SalesOrderHeader>()
                .Property(s => s.TotalExcl).HasColumnType("decimal(18,2)");
            modelBuilder.Entity<SalesOrderHeader>()
                .Property(s => s.TotalTax).HasColumnType("decimal(18,2)");
            modelBuilder.Entity<SalesOrderHeader>()
                .Property(s => s.TotalIncl).HasColumnType("decimal(18,2)");

            modelBuilder.Entity<SalesOrderLine>()
                .Property(l => l.Quantity).HasColumnType("decimal(18,2)");
            modelBuilder.Entity<SalesOrderLine>()
                .Property(l => l.Price).HasColumnType("decimal(18,2)");
            modelBuilder.Entity<SalesOrderLine>()
                .Property(l => l.TaxRate).HasColumnType("decimal(5,2)");
            modelBuilder.Entity<SalesOrderLine>()
                .Property(l => l.ExclAmount).HasColumnType("decimal(18,2)");
            modelBuilder.Entity<SalesOrderLine>()
                .Property(l => l.TaxAmount).HasColumnType("decimal(18,2)");
            modelBuilder.Entity<SalesOrderLine>()
                .Property(l => l.InclAmount).HasColumnType("decimal(18,2)");
        }
    }
}