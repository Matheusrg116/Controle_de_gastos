using ControleDeGastos.Models;
using Microsoft.EntityFrameworkCore;

namespace ControleDeGastos.Dados
{
    // Classe que faz a ligacao entre o sistema e o banco de dados
    public class ContextoBanco : DbContext
    {
        public ContextoBanco(DbContextOptions<ContextoBanco> options) : base(options){
        }

        // Tabela de pessoas no banco
        public DbSet<Pessoa> Pessoas { get; set; } = null!;

        // Tabela de transacoes no banco
        public DbSet<Transacao> Transacoes { get; set; } = null!;
    }
}
