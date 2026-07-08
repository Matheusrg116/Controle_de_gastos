const API_URL = "http://localhost:5000/api";

// Centraliza os tipos e as chamadas para a API do back-end
export type TipoTransacao = "Despesa" | "Receita";

export type Pessoa = {
  id: number;
  nome: string;
  idade: number;
};

export type TotalPessoa = {
  pessoaId: number;
  nome: string;
  idade: number;
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
};

export type TotaisResposta = {
  pessoas: TotalPessoa[];
  totalGeral: {
    totalReceitas: number;
    totalDespesas: number;
    saldo: number;
  };
};

async function tratarResposta(resposta: Response) {
  // Se a API retornar erro mostramos a mensagem recebida
  if (!resposta.ok) {
    const mensagem = await resposta.text();
    throw new Error(mensagem || "Ocorreu um erro.");
  }

  // Se deu certo convertemos a resposta para JSON
  return resposta.json();
}

export async function listarPessoas(): Promise<Pessoa[]> {
  // Busca todas as pessoas cadastradas
  const resposta = await fetch(`${API_URL}/Pessoas`);
  return tratarResposta(resposta);
}

export async function cadastrarPessoa(nome: string, idade: number) {
  // Envia uma nova pessoa para o back-end
  const resposta = await fetch(`${API_URL}/Pessoas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, idade }),
  });

  return tratarResposta(resposta);
}

export async function deletarPessoa(id: number) {
  // Remove uma pessoa pelo id
  const resposta = await fetch(`${API_URL}/Pessoas/${id}`, {
    method: "DELETE",
  });

  if (!resposta.ok) {
    const mensagem = await resposta.text();
    throw new Error(mensagem || "Erro ao deletar pessoa.");
  }
}

export async function cadastrarTransacao(
  descricao: string,
  valor: number,
  tipo: TipoTransacao,
  pessoaId: number,
) {
  // Envia uma nova transacao para o back-end
  const resposta = await fetch(`${API_URL}/Transacoes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ descricao, valor, tipo, pessoaId }),
  });

  return tratarResposta(resposta);
}

export async function consultarTotais(): Promise<TotaisResposta> {
  // Busca os totais calculados pelo back-end
  const resposta = await fetch(`${API_URL}/Totais`);
  return tratarResposta(resposta);
}
