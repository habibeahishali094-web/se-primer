import { createRoot } from "react-dom/client";
import "@fontsource-variable/literata";
import "@fontsource-variable/instrument-sans";
import "./stil.css";
import { ModelMasasi } from "./ModelMasasi";
import { Oyun } from "./Oyun";

createRoot(document.getElementById("root")!).render(
  new URLSearchParams(location.search).get("masa") === "1" ? <ModelMasasi /> : <Oyun />,
);
