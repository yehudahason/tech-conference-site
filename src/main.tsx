import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { SavedScheduleProvider } from "./components/SavedSchedule";
import { Home } from "./pages/Home";
import { Schedule } from "./pages/Schedule";
import { Speakers } from "./pages/Speakers";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <SavedScheduleProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="speakers" element={<Speakers />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </SavedScheduleProvider>
    </BrowserRouter>
  </StrictMode>,
);
