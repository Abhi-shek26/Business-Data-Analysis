import React from 'react';
import { Route, Routes } from 'react-router-dom';
import UploadPage from './pages/UploadPage';
import ResultPage from './pages/ResultPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<UploadPage />} />
      <Route path="/result/:jobId" element={<ResultPage />} />
    </Routes>
  );
}

export default App;
