using Event_management_Final.Data;
using Event_management_Final.DTOs;
using Event_management_Final.Extensions;
using Event_management_Final.Mapping;
using Event_management_Final.Models;
using Event_management_Final.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Event_management_Final.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController(EventManagementDbContext context) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<CategoryDto>>> GetAll()
    {
        var categories = await context.Categories.AsNoTracking().ToListAsync();
        return Ok(categories.Select(x => x.ToDto()));
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<CategoryDto>> Create(CategoryRequest request)
    {
        if (User.IsClient()) return Forbid();
        var entity = new CategoryEntity
        {
            CategoryId = IdGenerator.NewId("c"),
            CategoryName = request.Name,
            Description = request.Description,
            ColorCode = request.Color
        };
        context.Categories.Add(entity);
        await context.SaveChangesAsync();
        return Ok(entity.ToDto());
    }

    [Authorize]
    [HttpPut("{id}")]
    public async Task<ActionResult<CategoryDto>> Update(string id, CategoryRequest request)
    {
        if (User.IsClient()) return Forbid();
        var entity = await context.Categories.FindAsync(id);
        if (entity is null) return NotFound();
        entity.CategoryName = request.Name;
        entity.Description = request.Description;
        entity.ColorCode = request.Color;
        await context.SaveChangesAsync();
        return Ok(entity.ToDto());
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(string id)
    {
        if (User.IsClient()) return Forbid();
        var entity = await context.Categories.FindAsync(id);
        if (entity is null) return NotFound();
        context.Categories.Remove(entity);
        await context.SaveChangesAsync();
        return NoContent();
    }
}
