import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import { api } from "../api.js";
import BarraLateralAdmin from "../components/BarraLateralAdmin.jsx";
import BarraTopo from "../components/BarraTopo.jsx";

const FORM_VAZIO = { nome: "", email: "", password: "", id_departamento: "" };

const PERFIL_FUNCIONARIO = "FUNCIONARIO MUNICIPAL";
const PERFIL_ADMIN = "ADMINISTRADOR";

export default function NovoFuncionario() {
  const navigate = useNavigate();

  const [departamentos, setDepartamentos] = useState([]);
  const [form, setForm] = useState(FORM_VAZIO);
  const [tipoPerfil, setTipoPerfil] = useState(PERFIL_FUNCIONARIO);
  const [erro, setErro] = useState("");
  const [aGuardar, setAGuardar] = useState(false);

  useEffect(() => {
    api("/gestaoDepartamento/departamentos")
      .then(setDepartamentos)
      .catch((e) => setErro(e.message));
  }, []);

  const atualizar = (campo) => (e) =>
    setForm({ ...form, [campo]: e.target.value });

  async function aoSubmeter(e) {
    e.preventDefault();
    setErro("");

    if (!form.nome.trim() || !form.email.trim() || !form.password) {
      return setErro("Indica o nome, o email e a password.");
    }
    const eFuncionario = tipoPerfil === PERFIL_FUNCIONARIO;

    if (eFuncionario && !form.id_departamento) {
      return setErro("Seleciona o departamento do funcionário.");
    }

    setAGuardar(true);
    try {
      await api("/auth/funcionarios", {
        method: "POST",
        body: {
          nome: form.nome.trim(),
          email: form.email.trim(),
          password: form.password,
          tipoPerfil,
          // o administrador não tem departamento
          ...(eFuncionario && {
            id_departamento: Number(form.id_departamento),
          }),
        },
      });
      navigate("/admin/utilizadores");
    } catch (err) {
      setErro(err.message);
      setAGuardar(false);
    }
  }

  return (
    <div className="painel">
      <BarraLateralAdmin />

      <div className="painel-principal">
        <BarraTopo area="Área de administração" />

        <main className="painel-conteudo">
          <div className="painel-topo">
            <h2>Adicionar utilizador</h2>
          </div>

          <form onSubmit={aoSubmeter}>
            <div className="cartao">
              <div className="campo">
                <label>Tipo de utilizador</label>
                <div className="opcoes-gravidade">
                  <button
                    type="button"
                    className={`opcao ${
                      tipoPerfil === PERFIL_FUNCIONARIO ? "opcao-ativa" : ""
                    }`}
                    onClick={() => setTipoPerfil(PERFIL_FUNCIONARIO)}
                  >
                    Funcionário municipal
                  </button>
                  <button
                    type="button"
                    className={`opcao ${
                      tipoPerfil === PERFIL_ADMIN ? "opcao-ativa" : ""
                    }`}
                    onClick={() => setTipoPerfil(PERFIL_ADMIN)}
                  >
                    Administrador
                  </button>
                </div>
              </div>

              <div className="campo">
                <label htmlFor="f-nome">Nome</label>
                <input
                  id="f-nome"
                  type="text"
                  placeholder="Nome completo"
                  value={form.nome}
                  onChange={atualizar("nome")}
                />
              </div>

              <div className="campo">
                <label htmlFor="f-email">Email</label>
                <input
                  id="f-email"
                  type="email"
                  placeholder="funcionario@exemplo.com"
                  value={form.email}
                  onChange={atualizar("email")}
                />
              </div>

              <div className="campo">
                <label htmlFor="f-password">Password</label>
                <input
                  id="f-password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="Password inicial"
                  value={form.password}
                  onChange={atualizar("password")}
                />
              </div>

              {tipoPerfil === PERFIL_FUNCIONARIO && (
                <div className="campo">
                  <label htmlFor="f-dep">Departamento</label>
                  <select
                    id="f-dep"
                    value={form.id_departamento}
                    onChange={atualizar("id_departamento")}
                  >
                    <option value="">Seleciona um departamento</option>
                    {departamentos.map((d) => (
                      <option key={d.id_departamento} value={d.id_departamento}>
                        {d.nome_departamento}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {erro && (
                <p className="auth-erro" role="alert">
                  {erro}
                </p>
              )}
            </div>

            <div className="acoes-form">
              <button
                type="button"
                className="btn-cancelar"
                onClick={() => navigate("/admin/utilizadores")}
                disabled={aGuardar}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-auth btn-pequeno"
                disabled={aGuardar}
              >
                <FiPlus /> {aGuardar ? "A guardar…" : "Adicionar utilizador"}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}