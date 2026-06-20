import { AIChat } from "@/components/ai-chat";
import { Reveal } from "@/components/ui";
import { Camera, CloudRain, FlaskConical, LineChart, Languages, Leaf } from "lucide-react";

const CAPS = [
  { icon: LineChart, title: "Price prediction", desc: "2-week crop price forecasts by county." },
  { icon: Camera, title: "Disease detection", desc: "Diagnose 38 crop diseases from a leaf photo." },
  { icon: FlaskConical, title: "Fertilizer plans", desc: "NPK & organic recommendations per soil." },
  { icon: CloudRain, title: "Weather & climate", desc: "Rainfall outlook and climate-risk alerts." },
  { icon: Leaf, title: "Planting schedules", desc: "Best windows for your crop and region." },
  { icon: Languages, title: "English & Swahili", desc: "Switches automatically to your language." },
];

export default function AssistantPage() {
  return (
    <div className="section py-10">
      <Reveal>
        <h1 className="font-display text-3xl font-extrabold sm:text-4xl">AI Agricultural Assistant</h1>
        <p className="mt-1 max-w-2xl text-soil-600 dark:text-leaf-200/60">
          Your personal agronomist — trained on East African crops, soils and markets. Works on a
          basic smartphone, even over 2G.
        </p>
      </Reveal>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Reveal className="lg:col-span-3">
          <AIChat />
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            {CAPS.map((c) => (
              <div key={c.title} className="card p-5">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-leaf-50 text-leaf-600 dark:bg-white/5">
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-3 font-semibold">{c.title}</h3>
                <p className="mt-1 text-sm text-soil-600 dark:text-leaf-200/60">{c.desc}</p>
              </div>
            ))}
          </div>
          <div className="card mt-4 p-5 text-sm text-soil-600 dark:text-leaf-200/60">
            <p>
              <span className="font-semibold text-soil-800 dark:text-leaf-100">Demo mode:</span> responses
              come from FarmLink's built-in rule engine. Add an <code className="rounded bg-black/5 px-1 dark:bg-white/10">OPENAI_API_KEY</code>{" "}
              or <code className="rounded bg-black/5 px-1 dark:bg-white/10">ANTHROPIC_API_KEY</code> to enable
              the full conversational model.
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
