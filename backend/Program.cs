using backend.data;
using backend.endpoints;
using backend.security;
using backend.services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.HttpOverrides;
using System.Net;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlite(
        builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddScoped<ProjectService>();
builder.Services.AddScoped<BlogpostService>();
builder.Services.AddScoped<AuthService>();

builder.Services
    .AddIdentity<IdentityUser, IdentityRole>(options =>
    {
        options.User.RequireUniqueEmail = true;

        options.Password.RequiredLength = 8;

        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan =
            TimeSpan.FromMinutes(5);
    })
    .AddEntityFrameworkStores<ApplicationDbContext>();

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "Wpfw.Auth";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Strict;

    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest
        : CookieSecurePolicy.Always;

    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode =
            StatusCodes.Status401Unauthorized;

        return Task.CompletedTask;
    };

    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode =
            StatusCodes.Status403Forbidden;

        return Task.CompletedTask;
    };
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy(AppPolicies.WriteContent, policy =>
    {
        policy.RequireAuthenticatedUser();

        policy.RequireRole(
            AppRoles.Editor,
            AppRoles.Admin);
    });
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";

    options.Cookie.HttpOnly = true;

    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest
        : CookieSecurePolicy.Always;
});

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedProto;

    options.KnownProxies.Add(IPAddress.Parse("172.30.50.10"));
});

var app = builder.Build();

app.UseForwardedHeaders();

if (args.Contains("--seed-users") &&
    !app.Environment.IsDevelopment())
{
    throw new InvalidOperationException(
        "Testgebruikers mogen alleen lokaal worden aangemaakt.");
}

await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider
    .GetRequiredService<ApplicationDbContext>();

    await db.Database.MigrateAsync();

    await IdentitySeeder.SeedRolesAsync(scope.ServiceProvider);

    if (args.Contains("--seed-users"))
    {
        await IdentitySeeder.SeedTestUsersAsync(
            scope.ServiceProvider,
            app.Configuration);

        return;
    }
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthentication();
app.UseAuthorization();

app.Use(async (context, next) =>
{
    var method = context.Request.Method;

    if (method is "POST" or "PUT" or "PATCH" or "DELETE")
    {
        var antiforgery = context.RequestServices
            .GetRequiredService<IAntiforgery>();

        if (!await antiforgery.IsRequestValidAsync(context))
        {
            await Results.BadRequest("Ongeldig CSRF-token.")
                .ExecuteAsync(context);

            return;
        }
    }

    await next(context);
});

app.MapGet("/Auth/csrf", (
    HttpContext context,
    IAntiforgery antiforgery) =>
{
    var tokens = antiforgery.GetAndStoreTokens(context);

    return Results.Ok(new
    {
        token = tokens.RequestToken
    });
}).AllowAnonymous();

app.MapAuthEndpoints();
app.MapProjectEndpoints();
app.MapBlogPostEndpoints();
app.MapSessionEndpoints();

app.Run();

public partial class Program { }