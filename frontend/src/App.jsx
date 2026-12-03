import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Registo from "./pages/Registo.jsx";
import OcorrenciasCidadao from "./pages/OcorrenciasCidadao.jsx";
import ReportarOcorrencia from "./pages/Reportar.jsx";
import RotaProtegida from "./components/RotaProtegida.jsx";
import SemPermissoes from "./pages/SemPermissoes.jsx";
import DetalheOcorrencia from "./pages/DetalheOcorrencia.jsx";
import OcorrenciasAdmin from "./pages/OcorrenciasAdmin.jsx";
import DetalheOcorrenciaManagement from "./pages/DetalheOcorrenciaManagement.jsx";
import OcorrenciasFuncionario from "./pages/OcorrenciasFuncionario.jsx";
import DetalheOcorrenciaFuncionario from "./pages/DetalheOcorrenciaFuncionario.jsx";
import CategoriasAdmin from "./pages/CategoriasAdmin.jsx";
import DepartamentosAdmin from "./pages/DepartamentosAdmin.jsx";
import GestaoDepartamentos from "./pages/GestaoDepartamentos.jsx";
import GestaoUtilizadores from "./pages/GestaoUtilizadores.jsx";
import NovoFuncionario from "./pages/NovoFuncionario.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registo" element={<Registo />} />
      <Route path="/nao-autorizado" element={<SemPermissoes />} />

      <Route element={<RotaProtegida perfil="cidadao" />}>
        <Route path="/OcorrenciasCidadao" element={<OcorrenciasCidadao />} />
        <Route path="/reportar" element={<ReportarOcorrencia />} />
        <Route path="/ocorrencias/:id" element={<DetalheOcorrencia />} />
      </Route>

      <Route element={<RotaProtegida perfil="administrador" />}>
        <Route path="/admin/Ocorrencias" element={<OcorrenciasAdmin />} />
        <Route path="/admin/utilizadores/novo" element={<NovoFuncionario />} />
        <Route
          path="/admin/Ocorrencia/:id"
          element={<DetalheOcorrenciaManagement />}
        />
        <Route path="/admin/categorias" element={<CategoriasAdmin />} />
        <Route path="/admin/departamentos" element={<DepartamentosAdmin />} />
        <Route
          path="/admin/departamentos/:id"
          element={<GestaoDepartamentos />}
        />
        <Route path="/admin/utilizadores" element={<GestaoUtilizadores />} />
      </Route>

      <Route element={<RotaProtegida perfil="funcionario" />}>
        <Route
          path="/funcionario/ocorrencias"
          element={<OcorrenciasFuncionario />}
        />
        <Route
          path="/funcionario/Ocorrencia/:id"
          element={<DetalheOcorrenciaFuncionario />}
        />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>

    
  );
}
