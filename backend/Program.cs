using ControleDeGastos.Dados;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Configura o banco SQLite em um arquivo local
builder.Services.AddDbContext<ContextoBanco>(options =>
    options.UseSqlite("Data Source=banco.db"));

// Libera o acesso do front-end React para a API
builder.Services.AddCors(options =>
{
    options.AddPolicy("LiberarReact", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Permite que o projeto use controladores
builder.Services.AddControllers();

var app = builder.Build();

// Cria o banco automaticamente se ele ainda nao existir
using (var scope = app.Services.CreateScope())
{
    var banco = scope.ServiceProvider.GetRequiredService<ContextoBanco>();
    banco.Database.EnsureCreated();
}

// Ativa a regra de CORS configurada acima
app.UseCors("LiberarReact");

// Mapeia as rotas dos controladores
app.MapControllers();

// Inicia a API sempre na porta 5000
app.Run("http://localhost:5000");
