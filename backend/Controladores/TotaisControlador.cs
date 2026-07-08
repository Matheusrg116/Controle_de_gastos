using ControleDeGastos.Dados;
using Microsoft.AspNetCore.Mvc;

namespace ControleDeGastos.Controladores
{
    [Route("api/[controller]")]
    [ApiController]
    public class TotaisController : ControllerBase
    {
        private readonly ContextoBanco _banco;

        // Recebe o banco para consultar pessoas e transacoes
        public TotaisController(ContextoBanco banco)
        {
            _banco = banco;
        }

        [HttpGet]
        public IActionResult Consultar()
        {
            // Carrega os dados que serao usados nos calculos
            var pessoas = _banco.Pessoas.ToList();
            var transacoes = _banco.Transacoes.ToList();

            // Para cada pessoa somamos receitas, despesas e calculamos o saldo
            var totaisPorPessoa = pessoas.Select(pessoa =>
            {
                // Separa somente as transacoes da pessoa atual
                var transacoesDaPessoa = transacoes
                    .Where(t => t.PessoaId == pessoa.Id)
                    .ToList();

                // Soma apenas as transacoes do tipo Receita
                var totalReceitas = transacoesDaPessoa
                    .Where(t => t.Tipo == "Receita")
                    .Sum(t => t.Valor);

                // Soma apenas as transacoes do tipo Despesa
                var totalDespesas = transacoesDaPessoa
                    .Where(t => t.Tipo == "Despesa")
                    .Sum(t => t.Valor);

                // Retorna os totais calculados para uma pessoa
                return new
                {
                    PessoaId = pessoa.Id,
                    pessoa.Nome,
                    pessoa.Idade,
                    TotalReceitas = totalReceitas,
                    TotalDespesas = totalDespesas,
                    Saldo = totalReceitas - totalDespesas
                };
            }).ToList();

            // Soma os totais de todas as pessoas
            var totalGeralReceitas = totaisPorPessoa.Sum(t => t.TotalReceitas);
            var totalGeralDespesas = totaisPorPessoa.Sum(t => t.TotalDespesas);

            // O total geral junta os valores de todas as pessoas cadastradas
            return Ok(new
            {
                Pessoas = totaisPorPessoa,
                TotalGeral = new
                {
                    TotalReceitas = totalGeralReceitas,
                    TotalDespesas = totalGeralDespesas,
                    Saldo = totalGeralReceitas - totalGeralDespesas
                }
            });
        }
    }
}
