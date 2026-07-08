using ControleDeGastos.Dados;
using ControleDeGastos.Models;
using Microsoft.AspNetCore.Mvc;

namespace ControleDeGastos.Controladores
{
    [Route("api/[controller]")]
    [ApiController]
    public class TransacoesController : ControllerBase
    {
        private readonly ContextoBanco _banco;

        // Recebe o banco para usar nos metodos do controlador
        public TransacoesController(ContextoBanco banco)
        {
            _banco = banco;
        }

        [HttpGet]
        public IActionResult Listar()
        {
            // Busca todas as transacoes cadastradas
            var transacoes = _banco.Transacoes.ToList();
            return Ok(transacoes);
        }

        [HttpPost]
        public IActionResult Cadastrar(Transacao transacao)
        {
            // Validamos os campos principais antes de salvar a transacao
            if (string.IsNullOrWhiteSpace(transacao.Descricao))
                return BadRequest("A descricao e obrigatoria.");

            if (transacao.Valor <= 0)
                return BadRequest("O valor deve ser maior que zero.");

            if (transacao.Tipo != "Despesa" && transacao.Tipo != "Receita")
                return BadRequest("O tipo deve ser Despesa ou Receita.");

            // Busca a pessoa informada para validar se ela existe
            var pessoa = _banco.Pessoas.Find(transacao.PessoaId);

            if (pessoa == null)
                return BadRequest("A pessoa informada nao existe.");

            // Menores de 18 anos so podem cadastrar despesas
            if (pessoa.Idade < 18 && transacao.Tipo == "Receita")
                return BadRequest("Menores de 18 anos so podem cadastrar despesas.");

            // Salva a transacao depois que todas as regras passaram
            _banco.Transacoes.Add(transacao);
            _banco.SaveChanges();

            return Ok(transacao);
        }
    }
}
