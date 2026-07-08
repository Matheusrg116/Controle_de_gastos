namespace ControleDeGastos.Models
{
    // Modelo que representa uma pessoa cadastrada
    public class Pessoa
    {
        // Identificador unico gerado pelo banco
        public int Id { get; set; }

        // Nome informado no cadastro
        public string Nome { get; set; } = string.Empty;

        // Idade usada nas regras de negocio
        public int Idade { get; set; }
    }
}
