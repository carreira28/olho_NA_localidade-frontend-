import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import BarraLateralAdmin from "../components/BarraLateralAdmin.jsx";
import BarraTopo from "../components/BarraTopo.jsx";
import { lerUtilizador } from "../utils/sessao.js";

const PAPEIS = ["Cidadão", "Administrador", "Funcionário municipal"];

const nomePapel = (u) => {
  if (u.tipo === "cidadao") return "Cidadão";
  const perfil = (u.perfil ?? "").toUpperCase();
  if (perfil === "SUPER ADMIN") return "Super Admin";
  if (perfil === "ADMINISTRADOR") return "Administrador";
  return "Funcionário municipal";
};

const formatarDataHora = (valor) => {
  const d = new Date(valor);
  const hora = d.toLocaleTimeString("pt-PT", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${d.toLocaleDateString("pt-PT")} · ${hora}`;
};

const juntarContas = (contas) =>
  [
    ...contas.cidadaos.map((c) => ({
      tipo: "cidadao",
      id: c.id_cidadao,
      nome: c.nome,
      email: c.email,
      id_estado_conta: c.id_estado_conta,
      estado: c.estadoConta.tipo_estado_conta,
      perfil: null,
      id_departamento: null,
    })),
    ...contas.funcionarios.map((f) => ({
      tipo: "funcionario",
      id: f.id_funcionarioMunicipal,
      nome: f.nome,
      email: f.email,
      id_estado_conta: f.id_estado_conta,
      estado: f.estadoConta.tipo_estado_conta,
      perfil: f.perfil.tipo_utilizador,
      id_departamento: f.id_departamento,
    })),
  ].sort((a, b) => a.nome.localeCompare(b.nome));

const CLASSE_PAPEL = {
  Cidadão: "chip-ok",
  Administrador: "chip-info",
  "Funcionário municipal": "chip-info",
  "Super Admin": "chip-aviso",
};

const CLASSE_ESTADO = {
  ATIVO: "chip-ok",
  ATIVA: "chip-ok",
  DESATIVADO: "chip-erro",
  DESATIVADA: "chip-erro",
  INATIVO: "chip-erro",
  BLOQUEADO: "chip-erro",
};

function ChipPapel({ papel }) {
  const classe = CLASSE_PAPEL[papel] ?? "chip-neutro";
  return <span className={`chip ${classe}`}>{papel}</span>;
}

function ChipEstado({ estado }) {
  const classe = CLASSE_ESTADO[(estado ?? "").toUpperCase()] ?? "chip-neutro";
  return <span className={`chip ${classe}`}>{estado}</span>;
}

export default function GestaoUtilizadores() {
  const navigate = useNavigate();
  const eu = lerUtilizador();

  const [utilizadores, setUtilizadores] = useState([]);
  const [departamentos, setDepartamentos] = useState([]);
  const [estados, setEstados] = useState([]);
  const [versao, setVersao] = useState(0);
  const [pesquisa, setPesquisa] = useState("");
  const [filtroPapel, setFiltroPapel] = useState("");
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState("");

  const [selecionado, setSelecionado] = useState(null);
  const [form, setForm] = useState({
    nome: "",
    email: "",
    id_departamento: "",
    id_estado_conta: "",
  });
  const [historico, setHistorico] = useState([]);
  const [aGuardar, setAGuardar] = useState(false);
  const [erroForm, setErroForm] = useState("");

  useEffect(() => {
    Promise.all([
      api(`/gestaoUtilizadores/utilizadores`),
      api("/gestaoDepartamento/departamentos"),
    ])
      .then(([contas, deps]) => {
        setUtilizadores(juntarContas(contas));
        setEstados(contas.estados);
        setDepartamentos(deps);
      })
      .catch((e) => setErro(e.message))
      .finally(() => setACarregar(false));
  }, [versao]);

  const visiveis = useMemo(() => {
    const termo = pesquisa.trim();
    return utilizadores.filter((u) => {
      const passaPesquisa =
        !termo || u.nome.includes(termo) || u.email.includes(termo);
      const passaPapel = !filtroPapel || nomePapel(u) === filtroPapel;
      return passaPesquisa && passaPapel;
    });
  }, [utilizadores, pesquisa, filtroPapel]);

  const ehSuperAdmin = (u) => nomePapel(u) === "Super Admin";
  const ehMunicipal = (u) => nomePapel(u) === "Funcionário municipal";

  function abrirEditar(u) {
    setSelecionado(u);
    setForm({
      nome: u.nome,
      email: u.email,
      id_departamento: u.id_departamento ? String(u.id_departamento) : "",
      id_estado_conta: String(u.id_estado_conta),
    });
    setErroForm("");
    setHistorico([]);

    api(`/gestaoUtilizadores/utilizadores/${u.tipo}/${u.id}/historico`)
      .then(setHistorico)
      .catch((e) => setErroForm(e.message));
  }

  function fechar() {
    setSelecionado(null);
    setErroForm("");
    setHistorico([]);
  }

  async function guardar(e) {
    e.preventDefault();
    setErroForm("");

    if (!form.nome.trim() || !form.email.trim()) {
      return setErroForm("Indica o nome e o email.");
    }
    if (ehMunicipal(selecionado) && !form.id_departamento) {
      return setErroForm("Indica o departamento do funcionário.");
    }

    const corpo = {
      nome: form.nome.trim(),
      email: form.email.trim(),
      id_estado_conta: Number(form.id_estado_conta),
    };
    if (ehMunicipal(selecionado)) {
      corpo.id_departamento = Number(form.id_departamento);
    }

    setAGuardar(true);
    try {
      await api(
        `/gestaoUtilizadores/utilizadores/${selecionado.tipo}/${selecionado.id}`,
        {
          method: "PATCH",
          body: corpo,
        },
      );
      setVersao((v) => v + 1);
      fechar();
    } catch (err) {
      setErroForm(err.message);
    } finally {
      setAGuardar(false);
    }
  }

  const eProprio =
    selecionado &&
    selecionado.tipo === "funcionario" &&
    selecionado.id === eu?.id;

  return (
    <div className="painel">
      <BarraLateralAdmin />

      <div className="painel-principal">
        <BarraTopo area="Área de administração" />

        <main className="painel-conteudo">
          <div className="painel-topo">
            <h2>Utilizadores</h2>
            <button
              type="button"
              className="btn-auth btn-pequeno"
              onClick={() => navigate("/admin/utilizadores/novo")}
            >
              + Novo funcionário
            </button>
          </div>

          <div className="layout-duas-colunas">
            <div className="cartao">
              <div className="filtros">
                <div className="campo">
                  <label htmlFor="f-pesquisa">Pesquisar</label>
                  <input
                    id="f-pesquisa"
                    type="text"
                    placeholder="Nome ou e-mail"
                    value={pesquisa}
                    onChange={(e) => setPesquisa(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="f-papel">Papel</label>
                  <select
                    id="f-papel"
                    value={filtroPapel}
                    onChange={(e) => setFiltroPapel(e.target.value)}
                  >
                    <option value="">Todos</option>
                    {PAPEIS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {erro && <p className="auth-erro">{erro}</p>}
              {aCarregar && <p className="painel-sub">A carregar…</p>}
              {!aCarregar && !erro && visiveis.length === 0 && (
                <p className="painel-sub">Sem utilizadores para mostrar.</p>
              )}

              {visiveis.length > 0 && (
                <table>
                  <thead>
                    <tr>
                      <th>Utilizador</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiveis.map((u) => (
                      <tr key={`${u.tipo}-${u.id}`}>
                        <td>
                          <strong>{u.nome}</strong>
                          <br />
                          <small>{u.email}</small>
                          <br />
                          <ChipPapel papel={nomePapel(u)} />{" "}
                          <ChipEstado estado={u.estado} />
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn-secundario"
                            disabled={ehSuperAdmin(u)}
                            title={
                              ehSuperAdmin(u)
                                ? "O Super Admin não pode ser alterado"
                                : ""
                            }
                            onClick={() => abrirEditar(u)}
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <aside className="painel-lateral-form">
              {!selecionado ? (
                <div className="cartao">
                  <h3 className="cartao-titulo">Editar utilizador</h3>
                  <p className="painel-sub">
                    Seleciona “Editar” num utilizador para alterar os dados.
                  </p>
                </div>
              ) : (
                <>
                  <form className="cartao" onSubmit={guardar}>
                    <h3 className="cartao-titulo">Editar utilizador</h3>

                    <div className="campo">
                      <label htmlFor="u-nome">Nome</label>
                      <input
                        id="u-nome"
                        type="text"
                        value={form.nome}
                        onChange={(e) =>
                          setForm({ ...form, nome: e.target.value })
                        }
                      />
                    </div>

                    <div className="campo">
                      <label htmlFor="u-email">Email</label>
                      <input
                        id="u-email"
                        type="email"
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                      />
                    </div>

                    {ehMunicipal(selecionado) && (
                      <div className="campo">
                        <label htmlFor="u-dep">Departamento</label>
                        <select
                          id="u-dep"
                          value={form.id_departamento}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              id_departamento: e.target.value,
                            })
                          }
                        >
                          <option value="">Seleciona um departamento</option>
                          {departamentos.map((d) => (
                            <option
                              key={d.id_departamento}
                              value={d.id_departamento}
                            >
                              {d.nome_departamento}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="campo">
                      <label htmlFor="u-estado">Estado da conta</label>
                      <select
                        id="u-estado"
                        value={form.id_estado_conta}
                        disabled={eProprio}
                        onChange={(e) =>
                          setForm({ ...form, id_estado_conta: e.target.value })
                        }
                      >
                        {estados.map((s) => (
                          <option
                            key={s.id_estado_conta}
                            value={s.id_estado_conta}
                          >
                            {s.tipo_estado_conta}
                          </option>
                        ))}
                      </select>
                      {eProprio && (
                        <small className="campo-ajuda">
                          Não podes alterar o estado da tua própria conta.
                        </small>
                      )}
                    </div>

                    {erroForm && <p className="auth-erro">{erroForm}</p>}

                    <div className="acoes-form">
                      <button
                        type="submit"
                        className="btn-auth btn-pequeno"
                        disabled={aGuardar}
                      >
                        {aGuardar ? "A guardar…" : "Guardar alterações"}
                      </button>
                      <button
                        type="button"
                        className="btn-cancelar"
                        onClick={fechar}
                        disabled={aGuardar}
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>

                  <div className="cartao">
                    <h3 className="cartao-titulo">Histórico de estados</h3>
                    {historico.length === 0 ? (
                      <p className="painel-sub">Sem registos.</p>
                    ) : (
                      <ul className="timeline">
                        {historico.map((h, i) => (
                          <li
                            key={
                              h.id_historico_estado_cidadao ??
                              h.id_historico_estado_funcionario
                            }
                            className="timeline-item"
                          >
                            <span className="timeline-ponto" />
                            <small>{formatarDataHora(h.data_hora)}</small>
                            <strong>
                              {i === historico.length - 1
                                ? "Conta criada"
                                : h.estadoConta.tipo_estado_conta}
                            </strong>
                            <small>{h.admin?.nome ?? selecionado.nome}</small>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </>
              )}
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}