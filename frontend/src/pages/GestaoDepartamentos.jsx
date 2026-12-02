import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";
import BarraLateralAdmin from "../components/BarraLateralAdmin.jsx";
import BarraTopo from "../components/BarraTopo.jsx";

export default function EditarDepartamento() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [departamento, setDepartamento] = useState(null);
  const [nome, setNome] = useState("");
  const [categorias, setCategorias] = useState([]);
  const [todasCategorias, setTodasCategorias] = useState([]);
  const [idNova, setIdNova] = useState("");
  const [aCarregar, setACarregar] = useState(true);
  const [aGuardar, setAGuardar] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([
      api(`/gestaoDepartamento/departamentos/${id}`),
      api("/gestaoCategoria/categorias"),
    ])
      .then(([dep, listaCategorias]) => {
        setDepartamento(dep);
        setNome(dep.nome_departamento);
        setCategorias(dep.categorias);
        setTodasCategorias(listaCategorias);
      })
      .catch((e) => setErro(e.message))
      .finally(() => setACarregar(false));
  }, [id]);

  const disponiveis = todasCategorias.filter(
    (c) => !categorias.some((x) => x.id_categoria === c.id_categoria),
  );

  function adicionarCategoria() {
    if (!idNova) return;
    const escolhida = todasCategorias.find(
      (c) => c.id_categoria === Number(idNova),
    );
    if (!escolhida) return;
    setCategorias([...categorias, escolhida]);
    setIdNova("");
  }

  async function aoGuardar(e) {
    e.preventDefault();
    setErro("");

    if (!nome.trim()) return setErro("Indica o nome do departamento.");

    setAGuardar(true);
    try {
      await api(`/gestaoDepartamento/departamento/${id}`, {
        method: "PATCH",
        body: {
          nome_departamento: nome.trim(),
          categorias: categorias.map((c) => c.id_categoria),
        },
      });
      navigate("/admin/departamentos");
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
            <h2>Editar Departamento</h2>
          </div>

          {erro && (
            <p className="auth-erro" role="alert">
              {erro}
            </p>
          )}
          {aCarregar && <p className="painel-sub">A carregar…</p>}

          {departamento && (
            <form onSubmit={aoGuardar}>
              <div className="cartao">
                <h3 className="cartao-titulo">Nome</h3>
                <div className="campo">
                  <input
                    id="nome"
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                  />
                </div>
              </div>

              <div className="cartao">
                <h3 className="cartao-titulo">Categorias</h3>

                {categorias.length === 0 && (
                  <p className="painel-sub">
                    Sem categorias neste departamento.
                  </p>
                )}
                {categorias.map((c) => (
                  <div key={c.id_categoria} className="item-lista">
                    {c.tipo_categoria}
                  </div>
                ))}

                <div className="campo">
                  <select
                    value={idNova}
                    onChange={(e) => setIdNova(e.target.value)}
                  >
                    <option value="">Seleciona uma categoria</option>
                    {disponiveis.map((c) => (
                      <option key={c.id_categoria} value={c.id_categoria}>
                        {c.tipo_categoria}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    className="btn-auth btn-pequeno"
                    onClick={adicionarCategoria}
                    disabled={!idNova}
                  >
                    + Categoria
                  </button>
                </div>
              </div>

              <div className="cartao">
                <h3 className="cartao-titulo">
                  Funcionários: {departamento.nome_departamento}
                </h3>

                {departamento.funcionarios.length === 0 && (
                  <p className="painel-sub">
                    Sem funcionários neste departamento.
                  </p>
                )}
                {departamento.funcionarios.map((f) => (
                  <div
                    key={f.id_funcionarioMunicipal}
                    className="funcionario-linha"
                  >
                    <strong>{f.nome}</strong>
                    <small>{f.email}</small>
                  </div>
                ))}
              </div>

              <div className="acoes-form">
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={() => navigate("/admin/departamentos")}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-auth btn-pequeno"
                  disabled={aGuardar}
                >
                  {aGuardar ? "A guardar…" : "Guardar alterações"}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
