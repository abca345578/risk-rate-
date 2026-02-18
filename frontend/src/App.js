import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "@/components/Navbar";
import AnalyzePage from "@/pages/AnalyzePage";
import HistoryPage from "@/pages/HistoryPage";

function App() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-foreground grid-pattern">
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<AnalyzePage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          classNames: {
            toast: "bg-[#121212] border-border/40 text-foreground",
          },
        }}
      />
    </div>
  );
}

export default App;
