using System.ComponentModel.DataAnnotations;

namespace Api.Dtos;

public class ProductDto
{
    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [Range(0, 1_000_000)]
    public decimal Price { get; set; }

    [Range(0, 100_000)]
    public int StockQuantity { get; set; }

    [Range(10, 75)] public int? DiscountPercent { get; set; }
    public DateTime? DiscountStartsAt { get; set; }
    public DateTime? DiscountEndsAt { get; set; }
    [Range(1, 8760)] public int? DiscountDurationHours { get; set; }
}

public record StockChangeDto(int Delta);