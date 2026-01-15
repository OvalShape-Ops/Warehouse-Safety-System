import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import WareSafetyLanding from './WareSafetyLanding.jsx';
import Demo from './demo.jsx';
import Quiz from './Quiz.jsx';
import AdminDash from './AdminDashboard.jsx';
import EmployeeDash from './EmployeeDash.jsx';
import Login from './login.jsx';


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WareSafetyLanding />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/admin" element={<AdminDash />} />
        <Route path="/employee" element={<EmployeeDash />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
