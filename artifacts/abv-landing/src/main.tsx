import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { loadClarity } from "./lib/pixel";

loadClarity();
createRoot(document.getElementById("root")!).render(<App />);
