namespace ControleDeGastos.Models
{
    // Modelo que representa uma receita ou despesa
    public class Transacao
    {
        // Identificador unico gerado pelo banco
        public int Id { get; set; }

        // Texto que explica o motivo da transacao
        public string Descricao { get; set; } = string.Empty;

        // Valor em dinheiro da transacao
        public decimal Valor { get; set; }

        // Tipo permitido no sistema Despesa ou Receita
        public string Tipo { get; set; } = string.Empty;

        // Identificador da pessoa dona da transacao
        public int PessoaId { get; set; }
    }
}
