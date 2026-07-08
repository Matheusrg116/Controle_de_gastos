import { useEffect, useState } from "react";
import "./App.css";
import {
  cadastrarPessoa,
  cadastrarTransacao,
  consultarTotais,
  deletarPessoa,
  listarPessoas,
} from "./services/api";
import type { Pessoa, TipoTransacao, TotaisResposta } from "./services/api";

export default function App() {
  // Guarda a lista de pessoas que vem da API
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);

  // Guarda os totais calculados pelo back-end
  const [totais, setTotais] = useState<TotaisResposta | null>(null);

  // Campos do formulario de pessoas
  const [nome, setNome] = useState("");
  const [idade, setIdade] = useState("");

  // Campos do formulario de transacoes
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<TipoTransacao>("Despesa");
  const [pessoaId, setPessoaId] = useState("");

  // Carrega os dados quando a tela abre
  useEffect(() => {
    carregarDados();
  }, []);

  // Busca pessoas e totais no back-end
  async function carregarDados() {
    try {
      const pessoasDaApi = await listarPessoas();
      const totaisDaApi = await consultarTotais();

      setPessoas(pessoasDaApi);
      setTotais(totaisDaApi);
    } catch {
      alert("Nao foi possivel carregar os dados.");
    }
  }

  // Valida e envia uma nova pessoa para a API
  async function salvarPessoa() {
    if (!nome.trim() || !idade) {
      alert("Preencha o nome e a idade.");
      return;
    }

    try {
      await cadastrarPessoa(nome, Number(idade));

      // Limpa os campos depois do cadastro
      setNome("");
      setIdade("");
      await carregarDados();

      alert("Pessoa cadastrada com sucesso.");
    } catch (erro) {
      alert(erro instanceof Error ? erro.message : "Erro ao cadastrar pessoa.");
    }
  }

  // Valida e envia uma nova transacao para a API
  async function salvarTransacao() {
    if (!descricao.trim() || !valor || !pessoaId) {
      alert("Preencha todos os campos da transacao.");
      return;
    }

    // Busca a pessoa selecionada na lista carregada
    const pessoaEscolhida = pessoas.find(
      (pessoa) => pessoa.id === Number(pessoaId),
    );

    // O back-end tambem valida esta regra mas este aviso ajuda o usuario na tela
    if (pessoaEscolhida && pessoaEscolhida.idade < 18 && tipo === "Receita") {
      alert("Menores de 18 anos so podem cadastrar despesas.");
      return;
    }

    try {
      await cadastrarTransacao(
        descricao,
        Number(valor),
        tipo,
        Number(pessoaId),
      );

      // Limpa os campos depois do cadastro
      setDescricao("");
      setValor("");
      setTipo("Despesa");
      setPessoaId("");
      await carregarDados();

      alert("Transacao cadastrada com sucesso.");
    } catch (erro) {
      alert(
        erro instanceof Error ? erro.message : "Erro ao cadastrar transacao.",
      );
    }
  }

  // Remove uma pessoa e atualiza a tela depois da exclusao
  async function removerPessoa(id: number) {
    const confirmar = confirm(
      "Deseja deletar esta pessoa e as transacoes dela?",
    );

    if (!confirmar) return;

    try {
      await deletarPessoa(id);
      await carregarDados();
    } catch (erro) {
      alert(erro instanceof Error ? erro.message : "Erro ao deletar pessoa.");
    }
  }

  // Formata os valores para moeda brasileira
  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <div className="container">
      <h1>Controle de Gastos Residenciais</h1>

      {/* Formulario para cadastrar pessoas */}
      <section className="card">
        <h2>Cadastro de Pessoas</h2>

        <input
          placeholder="Nome"
          value={nome}
          onChange={(evento) => setNome(evento.target.value)}
        />

        <input
          type="number"
          placeholder="Idade"
          value={idade}
          onChange={(evento) => setIdade(evento.target.value)}
        />

        <button className="botao-formulario" onClick={salvarPessoa}>
          Cadastrar pessoa
        </button>
      </section>

      {/* Formulario para cadastrar transacoes */}
      <section className="card">
        <h2>Cadastro de Transacoes</h2>

        <input
          placeholder="Descricao"
          value={descricao}
          onChange={(evento) => setDescricao(evento.target.value)}
        />

        <input
          type="number"
          placeholder="Valor"
          value={valor}
          onChange={(evento) => setValor(evento.target.value)}
        />

        <select
          value={tipo}
          onChange={(evento) => setTipo(evento.target.value as TipoTransacao)}
        >
          <option value="Despesa">Despesa</option>
          <option value="Receita">Receita</option>
        </select>

        <select
          value={pessoaId}
          onChange={(evento) => setPessoaId(evento.target.value)}
        >
          <option value="">Selecione uma pessoa</option>

          {pessoas.map((pessoa) => (
            <option key={pessoa.id} value={pessoa.id}>
              {pessoa.nome} - {pessoa.idade} anos
            </option>
          ))}
        </select>

        <button className="botao-formulario" onClick={salvarTransacao}>
          Cadastrar transacao
        </button>
      </section>

      {/* Tabela que mostra os totais por pessoa e o total geral */}
      <section className="card">
        <h2>Consulta de Totais</h2>

        <table>
          <thead>
            <tr>
              <th>Pessoa</th>
              <th>Idade</th>
              <th>Receitas</th>
              <th>Despesas</th>
              <th>Saldo</th>
              <th>Acoes</th>
            </tr>
          </thead>

          <tbody>
            {totais?.pessoas.map((pessoa) => (
              <tr key={pessoa.pessoaId}>
                <td>{pessoa.nome}</td>
                <td>{pessoa.idade}</td>
                <td>{formatarMoeda(pessoa.totalReceitas)}</td>
                <td>{formatarMoeda(pessoa.totalDespesas)}</td>
                <td className={pessoa.saldo >= 0 ? "positivo" : "negativo"}>
                  {formatarMoeda(pessoa.saldo)}
                </td>
                <td>
                  <button
                    className="botao-deletar"
                    onClick={() => removerPessoa(pessoa.pessoaId)}
                  >
                    Deletar
                  </button>
                </td>
              </tr>
            ))}

            <tr className="total-geral">
              <td>Total geral</td>
              <td>-</td>
              <td>{formatarMoeda(totais?.totalGeral.totalReceitas ?? 0)}</td>
              <td>{formatarMoeda(totais?.totalGeral.totalDespesas ?? 0)}</td>
              <td>{formatarMoeda(totais?.totalGeral.saldo ?? 0)}</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  );
}
