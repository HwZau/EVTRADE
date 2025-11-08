using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;
using System.IdentityModel.Tokens.Jwt;
using EVTrade.API.Models;
using EVTrade.API.Services;

var builder = WebApplication.CreateBuilder(args);

// Add database context
builder.Services.AddDbContext<EVTradeDbContextGiaunhSE150014>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Add services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IListingService, ListingService>();
builder.Services.AddScoped<ITransactionService, TransactionService>();
builder.Services.AddScoped<ISwapTransactionService, SwapTransactionService>();
builder.Services.AddScoped<DataSeeder>();

// New services
builder.Services.AddScoped<ISearchService, SearchService>();
builder.Services.AddScoped<IPaymentGateway, FakePaymentGateway>();
builder.Services.AddScoped<IContractService, ContractService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<IFavoriteService, FavoriteService>();
// Background hosted service for expiry monitoring
// Temporarily disabled to avoid startup issues while DB schema is reconciled.
// Re-enable after adding the `battery_id` column or fixing EF mappings.
// builder.Services.AddHostedService<ListingExpiryService>();

// Add AutoMapper
builder.Services.AddAutoMapper(typeof(Program));

// Add Authentication and Authorization
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
}).AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false; // For development only
    options.SaveToken = true;
    options.Events = new JwtBearerEvents
    {
        OnAuthenticationFailed = context =>
        {
            Console.WriteLine($"Authentication failed: {context.Exception}");
            Console.WriteLine($"Error: {context.Exception.Message}");
            if (context.Exception.InnerException != null)
            {
                Console.WriteLine($"Inner Error: {context.Exception.InnerException.Message}");
            }
            return Task.CompletedTask;
        },
        OnTokenValidated = context =>
        {
            var token = context.SecurityToken as JwtSecurityToken;
            Console.WriteLine($"Token validated. Claims: {string.Join(", ", token?.Claims.Select(c => $"{c.Type}: {c.Value}") ?? Array.Empty<string>())}");
            return Task.CompletedTask;
        },
        OnMessageReceived = context =>
        {
            var token = context.Request.Headers["Authorization"].FirstOrDefault()?.Split(" ").Last();
            if (string.IsNullOrEmpty(token))
            {
                Console.WriteLine("No token received in request");
            }
            else
            {
                Console.WriteLine($"Received token: {token.Substring(0, Math.Min(token.Length, 20))}...");
            }
            return Task.CompletedTask;
        },
        OnChallenge = context =>
        {
            Console.WriteLine($"Challenge issued. Error: {context.Error}, ErrorDescription: {context.ErrorDescription}");
            return Task.CompletedTask;
        }
    };
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(
            builder.Configuration.GetValue<string>("Jwt:Key") ?? throw new InvalidOperationException("JWT key missing"))),
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidIssuer = builder.Configuration.GetValue<string>("Jwt:Issuer"),
        ValidAudience = builder.Configuration.GetValue<string>("Jwt:Audience"),
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});

// Add Authorization policies
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("RequireAdminRole", policy => policy.RequireClaim(ClaimTypes.Role, "Admin"));
    options.AddPolicy("RequireMemberRole", policy => policy.RequireClaim(ClaimTypes.Role, "Member"));
});

// Add CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        builder => builder
            .SetIsOriginAllowed(_ => true) // Allow any origin in development
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials());
});

// Add Controllers
builder.Services.AddControllers();

// Add API Documentation
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// -- Diagnostics: subscribe to global exception handlers and host lifetime events
AppDomain.CurrentDomain.UnhandledException += (s, e) =>
{
    Console.WriteLine("Unhandled exception (AppDomain): " + e.ExceptionObject?.ToString());
};
TaskScheduler.UnobservedTaskException += (s, e) =>
{
    Console.WriteLine("UnobservedTaskException: " + e.Exception?.ToString());
};

var lifetime = app.Lifetime;
lifetime.ApplicationStopping.Register(() =>
{
    Console.WriteLine("ApplicationStopping called");
    try
    {
        var st = new System.Diagnostics.StackTrace(true);
        Console.WriteLine(st.ToString());
    }
    catch (Exception ex)
    {
        Console.WriteLine("Failed to capture stacktrace: " + ex.Message);
    }
});

lifetime.ApplicationStopped.Register(() =>
{
    Console.WriteLine("ApplicationStopped called");
    try
    {
        var st = new System.Diagnostics.StackTrace(true);
        Console.WriteLine(st.ToString());
    }
    catch (Exception ex)
    {
        Console.WriteLine("Failed to capture stacktrace: " + ex.Message);
    }
});

// Seed data
using (var scope = app.Services.CreateScope())
{
    try
    {
        var seeder = scope.ServiceProvider.GetService<DataSeeder>();
        seeder?.Seed();
    }
    catch (Exception ex)
    {
        // Prevent seeding errors from bringing the whole app down during development
        Console.WriteLine("DataSeeder error: " + ex.Message);
    }
}

// Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Configure middleware pipeline
if (app.Environment.IsDevelopment())
{
    app.Use(async (context, next) =>
    {
        Console.WriteLine($"\nRequest: {context.Request.Method} {context.Request.Path}");
        Console.WriteLine($"Auth Header: {context.Request.Headers["Authorization"]}");
        await next();
        Console.WriteLine($"Response Status Code: {context.Response.StatusCode}");
    });
}

app.UseHttpsRedirection();

// CORS must be before Auth
app.UseCors("AllowReactApp");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
