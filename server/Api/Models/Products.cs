namespace Api.Models;

public class Product
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int StockQuantity { get; set; }
    public string? ImageUrl { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public int? DiscountPercent { get; set; }
    public DateTime? DiscountStartAt { get; set; }
    public DateTime? DiscountEndsAt { get; set; }

    //compute every rea, not stored in the database
    public bool IsDiscountActive =>
        DiscountPercent is not null
        && DiscountStartAt is { } s && DiscountEndsAt is { } e
        && DateTime.UtcNow >= s && DateTime.UtcNow < e;
    
    public decimal SalePrice => IsDiscountActive
        ? Math.Round(Price * (100 - DiscountPercent!.Value) / 100m, 2)
        : Price;
}