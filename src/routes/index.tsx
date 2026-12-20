import { createFileRoute } from "@tanstack/react-router";
import { CursorFollower } from "@/components/site/CursorFollower";
import { Nav } from "@/components/site/Nav";
import { ProgressRail } from "@/components/site/ProgressRail";
import { About } from "@/sections/About";
import { Contact } from "@/sections/Contact";
import { Hero } from "@/sections/Hero";
import { OperationTeaser } from "@/sections/OperationTeaser";
import { Projects } from "@/sections/Projects";
import { Record } from "@/sections/Record";
import { Skills } from "@/sections/Skills";
import { CommandDeck } from "@/terminal/CommandDeck";

const title = "VISHAL Adepu— Adepu Vishal, Cyber Security & Full-Stack Developer";
const description =
  "Adepu Vishal: M.Tech Cyber Security student and full-stack developer in Hyderabad. Projects, security internship record, a command deck and a playable tactical resume.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      <Nav />
      <ProgressRail />
      <CursorFollower />
      <main>
        <Hero />
        <About />
        <Skills />
        <Record />
        <Projects />
        <OperationTeaser />
        <CommandDeck />
        <Contact />
      </main>
    </>
  );
}
