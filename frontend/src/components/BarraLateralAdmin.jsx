import { NavLink, useNavigate } from "react-router-dom";
import { terminarSessao } from "../utils/sessao.js";
import { TiThListOutline } from "react-icons/ti";
import { IoIosLogOut } from "react-icons/io";
import { HiOutlineUserGroup } from "react-icons/hi2";
import { IoPricetagsOutline } from "react-icons/io5";
import { FaUser } from "react-icons/fa";

const classeMenu = ({ isActive }) =>
  isActive ? "menu-item ativo" : "menu-item";

export default function BarraLateral() {
  const navigate = useNavigate();

  return (
    <aside className="painel-lateral">
      <div>
        <p className="painel-marca">Olho na localidade</p>
        <p className="painel-area">Administrador</p>

        <nav>
          <NavLink to="/admin/ocorrencias" end className={classeMenu}>
            <TiThListOutline />
            <span>Todas as Ocorrencias</span>
          </NavLink>

          <NavLink to="/admin/categorias" className={classeMenu}>
            <IoPricetagsOutline />
            <span>Categorias</span>
          </NavLink>

          <NavLink to="/admin/utilizadores" className={classeMenu}>
            <FaUser />
            <span>Utilizadores</span>
          </NavLink>

          <NavLink to="/admin/departamentos" className={classeMenu}>
            <HiOutlineUserGroup />
            <span>Departamentos</span>
          </NavLink>
        </nav>
      </div>

      <button
        className="menu-item menu-sair"
        onClick={() => terminarSessao(navigate)}
      >
        <IoIosLogOut className="meu-icone" />
        <span>Terminar sessão</span>
      </button>
    </aside>
  );
}
