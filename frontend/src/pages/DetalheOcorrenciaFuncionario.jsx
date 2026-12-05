import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiArrowLeft, FiImage } from "react-icons/fi";
import { api } from "../api.js";
import BarraLateralFuncionario from "../components/BarraLateralFuncionario.jsx";
import BarraTopo from "../components/BarraTopo.jsx";
import { FaSave } from "react-icons/fa";

const TIPO_VALIDACAO = "VALIDACAO";
const TIPO_RESOLUCAO = "RESOLUCAO";

const CLASSE_CHIP = {
  PENDENTE: "chip-aviso",
  VALIDADA: "chip-ok",
  REJEITADA: "chip-erro",
  "NAO INICIADA": "chip-neutro",
  "EM ANALISE": "chip-info",
  "EM RESOLUCAO": "chip-info",
  RESOLVIDA: "chip-ok",
};

const CLASSE_CHIP_NAME = {
  PENDENTE: "Pendente",
  VALIDADA: "Validada",
  REJEITADA: "Rejeitada",
  "NAO INICIADA": "Não iniciada",
  "EM ANALISE": "Em análise",
  "EM RESOLUCAO": "Em resolução",
  RESOLVIDA: "Resolvida",
};

const TITULO_EVENTO = {
  PENDENTE: "Ocorrência submetida",
  VALIDADA: "Ocorrência validada",
  REJEITADA: "Ocorrência rejeitada",
  EM_ANALISE: "Em análise",
  EM_RESOLUCAO: "Em resolução",
  RESOLVIDA: "Ocorrência resolvida",
};

const PASSOS = {
  NAO_INICIADA: {
    proximo: "EM ANALISE",
    botao: "Iniciar análise",
  },

  "EM ANALISE": {
    proximo: "EM RESOLUCAO",
    botao: "Iniciar Resolução",
  },

  "EM RESOLUCAO": {
    proximo: "RESOLVIDA",
    botao: "Marcar como resolvida",
  },
};
const name = (texto) => CLASSE_CHIP_NAME[texto] ?? texto;

const estadoAtual = (historico = [], tipo) =>
  historico.find((h) => h.estado.tipo.nome_tipo === tipo)?.estado.nome_estado ??
  null;

const formatarDataHora = (valor) => {
  const d = new Date(valor);
  return d.toLocaleDateString("pt-PT");
};

function Chip({ texto }) {
  const classe = CLASSE_CHIP[texto] ?? "chip-neutro";
  return <span className={`chip ${classe}`}>{name(texto)}</span>;
}

function Mapa({ latitude, longitude }) {
  const delta = 0.004;
  const bbox = [
    longitude - delta,
    latitude - delta,
    longitude + delta,
    latitude + delta,
  ].join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude},${longitude}`;

  return (
    <iframe
      className="detalhe-mapa"
      title="Localização da ocorrência"
      src={src}
      loading="lazy"
    />
  );
}

export default function DetalheOcorrencia() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [problema, setProblema] = useState(null);
  const [aCarregar, setACarregar] = useState(true);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);
  const [aAvancar, setAAvancar] = useState(false);
  const [erroEstado, setErroEstado] = useState("");

  useEffect(() => {
    api(`/api/gestao/problemas/${id}`)
      .then(setProblema)
      .catch((e) => setErro(e.message))
      .finally(() => setACarregar(false));
  }, [id, versao]);

  const validacao = problema
    ? (estadoAtual(problema.historicoEstados, TIPO_VALIDACAO) ?? "PENDENTE")
    : null;
  const resolucao = problema
    ? (estadoAtual(problema.historicoEstados, TIPO_RESOLUCAO) ?? "NAO_INICIADA")
    : null;

  const eventos = problema ? [...problema.historicoEstados].reverse() : [];

  const temLocalizacao =
    problema?.latitude != null && problema?.longitude != null;

  const passo = problema ? PASSOS[resolucao] : null;
  const validada = validacao === "VALIDADA";

  const avancarEstado = async () => {
    if (!passo) return;
    setErroEstado("");
    setAAvancar(true);
    try {
      await api(`/api/estado/${id}`, {
        method: "PUT",
        body: { nome_estado: passo.proximo },
      });
      setVersao((v) => v + 1);
    } catch (e) {
      setErroEstado(e.message);
    } finally {
      setAAvancar(false);
    }
  };
  console.log({ validacao, resolucao, passo, validada });
  return (
    <div className="painel">
      <BarraLateralFuncionario />

      <div className="painel-principal">
        <BarraTopo />

        <main className="painel-conteudo">
          <div className="painel-topo">
            <div>
              <h2>Detalhe da ocorrência</h2>
              <p className="painel-sub">Ocorrências do departamento</p>
            </div>
          </div>

          {aCarregar && <p className="painel-sub">A carregar…</p>}

          {erro && (
            <>
              <p className="auth-erro">{erro}</p>
              <button
                className="btn-secundario"
                onClick={() => navigate("/funcionario/ocorrencias")}
              >
                Voltar às ocorrências
              </button>
            </>
          )}

          {problema && (
            <div className="detalhe-grid">
              <div className="detalhe-coluna">
                <div className="cartao">
                  <p className="detalhe-data">
                    Submetida em {formatarDataHora(problema.data_criacao)}
                  </p>
                  <h3 className="detalhe-titulo">{problema.descricao}</h3>

                  <div className="detalhe-estados">
                    <div>
                      <span className="rotulo-estado">Validação</span>
                      <Chip texto={validacao} />
                    </div>
                    <div>
                      <span className="rotulo-estado">Resolução</span>
                      <Chip texto={resolucao} />
                    </div>
                  </div>

                  <p className="detalhe-gravidade">
                    Gravidade: {problema.gravidade ? "Urgente" : "Não Urgente"}
                  </p>

                  <p className="rotulo-estado">Fotografia anexada:</p>
                  {problema.fotos.length > 0 ? (
                    <div className="detalhe-fotos">
                      {problema.fotos.map((f) => (
                        <a
                          key={f.id_foto}
                          href={f.foto}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img src={f.foto} alt="Fotografia da ocorrência" />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div className="detalhe-sem-foto">
                      <FiImage size={24} />
                    </div>
                  )}

                  <p className="detalhe-categoria">
                    {problema.categoria.tipo_categoria}
                  </p>
                </div>

                <div className="cartao">
                  <h3 className="cartao-titulo">Localização</h3>
                  {temLocalizacao ? (
                    <>
                      <Mapa
                        latitude={problema.latitude}
                        longitude={problema.longitude}
                      />
                      <p className="detalhe-coords">
                        {problema.latitude}, {problema.longitude}
                      </p>
                    </>
                  ) : (
                    <p className="painel-sub">Sem localização registada.</p>
                  )}
                </div>
              </div>

              <div className="detalhe-coluna">
                {validada && (
                  <div className="cartao">
                    <h3 className="cartao-titulo">Estado da resolução</h3>

                    {passo ? (
                      <>
                        {erroEstado && (
                          <p className="auth-erro">{erroEstado}</p>
                        )}
                        <div className="acoes-form">
                          <button
                            type="button"
                            className="btn-auth btn-pequeno"
                            disabled={aAvancar}
                            onClick={avancarEstado}
                          >
                            <FaSave />
                            {aAvancar ? "A guardar…" : passo.botao}
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="painel-sub">
                        Esta ocorrência está resolvida e já não pode ser
                        alterada.
                      </p>
                    )}
                  </div>
                )}

                <div className="cartao">
                  <h3 className="cartao-titulo">Histórico da ocorrência</h3>

                  <ul className="timeline">
                    {eventos.map((h) => {
                      const nome = h.estado.nome_estado;
                      return (
                        <li
                          key={h.id_historicoEstados}
                          className="timeline-item"
                        >
                          <span className="timeline-ponto" />
                          <small>{formatarDataHora(h.data_hora)}</small>
                          <strong>{TITULO_EVENTO[nome] ?? name(nome)}</strong>
                          <small>
                            {h.funcionario?.nome ?? problema.cidadao?.nome}
                          </small>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <button
                  className="btn-auth detalhe-voltar"
                  onClick={() => navigate("/funcionario/ocorrencias")}
                >
                  <FiArrowLeft />
                  Voltar às ocorrências
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
