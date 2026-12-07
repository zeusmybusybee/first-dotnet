using Api.Data;
using Api.Dtos;
using Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController(AppDbContext db, IWebHostEnvironment env) : ControllerBase
{
    private static readonly string[] AllowedExt = [".jpg", ".jpeg", ".png", ".webp"];

    private string UploadsFolder => Path.Combine(env.ContentRootPath, "wwwroot", "uploads");

    // ---------- public (the store reads these without login) ----------

    [AllowAnonymous]
    [HttpGet]
    public async Task<IEnumerable<Product>> GetAll() =>
        await db.Products.AsNoTracking().OrderBy(p => p.Id).ToListAsync();

    [AllowAnonymous]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<Product>> Get(int id) =>
        await db.Products.FindAsync(id) is { } p ? p : NotFound();

    // ---------- admin only ----------

    [Authorize(Policy = "AdminOnly")]
    [HttpPost]
    public async Task<ActionResult<Product>> Create(ProductDto dto)
    {
        var product = new Product
        {
            Name = dto.Name,
            Price = dto.Price,
            StockQuantity = dto.StockQuantity
        };

        db.Products.Add(product);
        var error = ApplyDiscount(product, dto);   // in Update, use p instead of product
        if (error is not null) return BadRequest(error);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, ProductDto dto)
    {
        var p = await db.Products.FindAsync(id);
        if (p is null) return NotFound();

        p.Name = dto.Name;
        p.Price = dto.Price;
        p.StockQuantity = dto.StockQuantity;
        var error = ApplyDiscount(p, dto);   // in Update, use p instead of product
        if (error is not null) return BadRequest(error);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPost("{id:int}/image")]
    [RequestSizeLimit(2_000_000)]
    public async Task<IActionResult> UploadImage(int id, IFormFile file)
    {
        var p = await db.Products.FindAsync(id);
        if (p is null) return NotFound();

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (file.Length == 0 || file.Length > 2_000_000
            || !AllowedExt.Contains(ext) || !file.ContentType.StartsWith("image/"))
            return BadRequest("Upload a JPG, PNG or WebP image under 2 MB.");

        if (!await LooksLikeImage(file))
            return BadRequest("That file is not a valid image.");

        Directory.CreateDirectory(UploadsFolder);

        // random name: never trust the client's file name
        var fileName = $"{Guid.NewGuid():N}{ext}";
        await using (var stream = System.IO.File.Create(Path.Combine(UploadsFolder, fileName)))
            await file.CopyToAsync(stream);

        DeleteImageFile(p.ImageUrl);          // remove the old image
        p.ImageUrl = $"/uploads/{fileName}";
        await db.SaveChangesAsync();

        return Ok(new { p.ImageUrl });
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var p = await db.Products.FindAsync(id);
        if (p is null) return NotFound();

        DeleteImageFile(p.ImageUrl);
        db.Products.Remove(p);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Policy = "AdminOnly")]
    [HttpPatch("{id:int}/stock")]
    public async Task<IActionResult> ChangeStock(int id, StockChangeDto dto)
    {
        var rows = await db.Products
            .Where(p => p.Id == id && p.StockQuantity + dto.Delta >= 0)
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.StockQuantity, p => p.StockQuantity + dto.Delta));

        if (rows == 0) return Conflict("Product not found, or stock would go below zero.");

        var stock = await db.Products.Where(p => p.Id == id).Select(p => p.StockQuantity).FirstAsync();
        return Ok(new { stockQuantity = stock });
    }

    // ---------- helpers ----------

    private void DeleteImageFile(string? url)
    {
        if (string.IsNullOrEmpty(url)) return;
        var path = Path.Combine(UploadsFolder, Path.GetFileName(url));
        if (System.IO.File.Exists(path)) System.IO.File.Delete(path);
    }

    // checks the first bytes (JPEG, PNG, WebP), since extension and content type can be faked
    private static async Task<bool> LooksLikeImage(IFormFile file)
    {
        var h = new byte[12];
        await using var s = file.OpenReadStream();
        if (await s.ReadAsync(h) < 12) return false;

        var jpeg = h[0] == 0xFF && h[1] == 0xD8 && h[2] == 0xFF;
        var png = h[0] == 0x89 && h[1] == 0x50 && h[2] == 0x4E && h[3] == 0x47;
        var webp = h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P';
        return jpeg || png || webp;
    }
    private static string? ApplyDiscount(Product p, ProductDto dto)
    {
        if (dto.DiscountPercent is null)
        {
            p.DiscountPercent = null;
            p.DiscountStartAt = null;
            p.DiscountEndsAt = null;
            return null;
        }

        var now = DateTime.UtcNow;
        DateTime start, end;

        if (dto.DiscountDurationHours is { } hours)
        {
            start = now;
            end = now.AddHours(hours);
        }
        else
        {
            if (dto.DiscountEndsAt is null) return "Set when the discount ends, or a number of hours.";
            start = dto.DiscountStartsAt?.ToUniversalTime() ?? now;
            end = dto.DiscountEndsAt.Value.ToUniversalTime();
        }

        if (end <= start) return "The discount must end after it starts.";
        if (end <= now) return "The discount end must be in the future.";

        p.DiscountPercent = dto.DiscountPercent;
        p.DiscountStartAt = start;
        p.DiscountEndsAt = end;
        return null;
    }

}