import { createRoot } from "react-dom/client";
import "@fontsource-variable/literata";
import "@fontsource-variable/instrument-sans";
import "./stil.css";
import { Oyun } from "./Oyun";

createRoot(document.getElementById("root")!).render(<Oyun />);
