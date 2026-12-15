using backend.DTO;
using Microsoft.AspNetCore.Identity;

namespace backend.endpoints;

public static class SessionEndpoints
{
    public static IEndpointRouteBuilder MapSessionEndpoints(
        this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet("/Auth/me", async (
            HttpContext context,
            UserManager<IdentityUser> users) =>
        {
            context.Response.Headers.CacheControl = "no-store";

            var user = await users.GetUserAsync(context.User);

            if (user is null)
                return Results.Unauthorized();

            var result = new GetUser(
                user.Id,
                user.Email!,
                await users.GetRolesAsync(user));

            return Results.Ok(result);
        }).RequireAuthorization();

        return endpoints;
    }
}