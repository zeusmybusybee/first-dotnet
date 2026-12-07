using Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Booking> Bookings => Set<Booking>();
    public DbSet<User> Users => Set<User>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(p => p.ImageUrl).HasMaxLength(500);

            // stock can never go below zero, even if two requests collide
           entity.ToTable(t =>
            {
                t.HasCheckConstraint("CK_Products_StockQuantity", "\"StockQuantity\" >= 0");
                t.HasCheckConstraint("CK_Products_DiscountPercent",
                    "\"DiscountPercent\" IS NULL OR \"DiscountPercent\" BETWEEN 10 AND 75");
            });
        });

        modelBuilder.Entity<Booking>(entity =>
        {
            entity.Property(b => b.Name).IsRequired().HasMaxLength(200);
            entity.Property(b => b.Email).IsRequired().HasMaxLength(320);

            // prevents two people from booking the same slot
            entity.HasIndex(b => new { b.BookingDate, b.BookingTime }).IsUnique();
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.Property(u => u.Email).IsRequired().HasMaxLength(320);
            entity.HasIndex(u => u.Email).IsUnique();
        });
    }
}