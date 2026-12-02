/*import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api.js";*/
import BarraLateralAdmin from "../components/BarraLateralAdmin.jsx";
import BarraTopo from "../components/BarraTopo.jsx";

export default function EditarDepartamento() {
  return (
    <div className="painel">
      <BarraLateralAdmin />

      <div className="painel-principal">
        <BarraTopo area="Área de administração" />

        <main className="painel-conteudo">
          <div className="painel-topo">
            <h2>Utilizadores</h2>
          </div>
        </main>
        <div className="cartao">
          <h3 className="cartao-titulo">Os seus pedidos</h3>
          <div className="filtros">
            <div>
              <label htmlFor="f-estado">Pesquisar</label>
            </div>

            <div>
              <label htmlFor="f-categoria">Papel</label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
