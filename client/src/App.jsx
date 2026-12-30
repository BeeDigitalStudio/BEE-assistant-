import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminApp } from './components/admin/AdminApp.jsx';
import { ChatWidget } from './components/chat/ChatWidget.jsx';
import { StudioShowcase } from './components/showcase/StudioShowcase.jsx';

function PublicSite() {
  const [chatOpen, setChatOpen] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState(null);

  const handleOpenChat = (promptText = null) => {
    setChatOpen(true);
    if (typeof promptText === 'string' && promptText.trim()) {
      setExternalPrompt(promptText);
    }
  };

  return (
    <>
      <StudioShowcase onOpenChat={handleOpenChat} />
      <ChatWidget
        isOpen={chatOpen}
        onToggle={() => setChatOpen((prev) => !prev)}
        onClose={() => setChatOpen(false)}
        externalPrompt={externalPrompt}
        onConsumeExternalPrompt={() => setExternalPrompt(null)}
      />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicSite />} />
        <Route path="/admin" element={<AdminApp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
