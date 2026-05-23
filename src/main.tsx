import { createRoot } from "react-dom/client";
import App from "./app/App"; // Double check: is your folder named 'app' or 'App'?
import "./styles/index.css";

const container = document.getElementById("root");
if (container) {
  createRoot(container).render(<App />);
}