using backend.data;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing.Handlers;

namespace backend.Tests;

public sealed class ApiFactory : WebApplicationFactory<Program>
{
    private readonly SqliteConnection _connection =
        new("Data Source=:memory:");

    public ApiFactory()
    {
        _connection.Open();
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.ConfigureServices(services =>
        {
            services.RemoveAll<ApplicationDbContext>();
            services.RemoveAll<DbContextOptions<ApplicationDbContext>>();
            services.RemoveAll<
                IDbContextOptionsConfiguration<ApplicationDbContext>>();

            services.AddDbContext<ApplicationDbContext>(options =>
                options.UseSqlite(_connection));

            var options = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseSqlite(_connection)
                .Options;

            using var db = new ApplicationDbContext(options);
            db.Database.Migrate();
        });
    }

    public HttpClient CreateApiClient()
    {
        return CreateDefaultClient(
            new Uri("https://localhost"),
            new CsrfHandler(),
            new CookieContainerHandler());
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);

        if (disposing)
            _connection.Dispose();
    }


    private sealed class CsrfHandler : DelegatingHandler
    {
        protected override async Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            if (request.Method.Method is "POST" or "PUT" or "PATCH" or "DELETE")
            {
                using var tokenRequest = new HttpRequestMessage(
                    HttpMethod.Get,
                    new Uri(request.RequestUri!, "/Auth/csrf"));

                using var tokenResponse = await base.SendAsync(
                    tokenRequest,
                    cancellationToken);

                tokenResponse.EnsureSuccessStatusCode();

                var result = await tokenResponse.Content
                    .ReadFromJsonAsync<CsrfToken>(
                        cancellationToken: cancellationToken);

                request.Headers.Add(
                    "X-CSRF-TOKEN",
                    result!.Token);
            }

            return await base.SendAsync(request, cancellationToken);
        }
    }

    private sealed record CsrfToken(string Token);
}