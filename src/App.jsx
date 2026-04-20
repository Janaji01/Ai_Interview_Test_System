import { BrowserRouter, Routes, Route } from 'react-router-dom';

import LoginPage           from './pages/LoginPage';
import LoadingPage         from './pages/Dashboard';          // 3-sec welcome animation → /dashboard
import DashboardPage       from './pages/DashboardPage';      // interview type picker
import ResumeUploadPage    from './pages/ResumeUploadPage';
import GovernmentExamPage  from './pages/GovernmentExamPage';
import RoleSelectionPage   from './pages/RoleSelectionPage';
import DifficultyPage      from './pages/DifficultyPage';
import CountdownPage       from './pages/CountdownPage';
import InterviewChamber    from './pages/InterviewChamber';
import ResultsPage         from './pages/ResultsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"           element={<LoginPage />} />
        <Route path="/loading"    element={<LoadingPage />} />
        <Route path="/dashboard"  element={<DashboardPage />} />
        <Route path="/resume"     element={<ResumeUploadPage />} />
        <Route path="/government" element={<GovernmentExamPage />} />
        <Route path="/roles"      element={<RoleSelectionPage />} />
        <Route path="/difficulty" element={<DifficultyPage />} />
        <Route path="/countdown"  element={<CountdownPage />} />
        <Route path="/chamber"    element={<InterviewChamber />} />
        <Route path="/results"    element={<ResultsPage />} />
      </Routes>
    </BrowserRouter>
  );
}
