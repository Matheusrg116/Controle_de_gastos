using ControleDeGastos.Dados;
using ControleDeGastos.Models;
using Microsoft.AspNetCore.Mvc;

namespace ControleDeGastos.Controladores
{
    [Route("api/[controller]")]
    [ApiController]
    public class PessoasController : ControllerBase
    {
        private readonly ContextoBanco _banco;

        // Recebe o banco para usar nos metodos do controlador
        public PessoasController(ContextoBanco banco)
        {
            _banco = banco;
        }

        [HttpGet]
        public IActionResult Listar()
        {
            // Busca todas as pessoas cadastradas
            var pessoas = _banco.Pessoas.ToList();
            return Ok(pessoas);
        }

        [HttpPost]
        public IActionResult Cadastrar(Pessoa pessoa)
        {
            // Valida os dados antes de salvar para evitar cadastro incompleto
            if (string.IsNullOrWhiteSpace(pessoa.Nome))
                return BadRequest("O nome e obrigatorio.");

            if (pessoa.Idade < 0)
                return BadRequest("A idade nao pode ser negativa.");

            // Salva a nova pessoa no banco
            _banco.Pessoas.Add(pessoa);
            _banco.SaveChanges();

            return Ok(pessoa);
        }

        [HttpDelete("{id}")]
        public IActionResult Deletar(int id)
        {
            // Procura a pessoa pelo id recebido na rota
            var pessoa = _banco.Pessoas.Find(id);

            if (pessoa == null)
                return NotFound("Pessoa nao encontrada.");

            // Ao apagar uma pessoa tambem apagamos as transacoes ligadas a ela
            var transacoes = _banco.Transacoes.Where(t => t.PessoaId == id);
            _banco.Transacoes.RemoveRange(transacoes);

            // Remove a pessoa depois de remover as transacoes dela
            _banco.Pessoas.Remove(pessoa);
            _banco.SaveChanges();

            return Ok();
        }
    }
}
