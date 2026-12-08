import { DraftBar, Hero, Toc, TopBar } from "@/components/blog/chrome";
import { Evaluation, Ideas, Inquiry, Iteration, Problem, Reflection, Stakeholders } from "@/sections/Sections";
import { Footer, References } from "@/sections/Closing";

export function App() {
  return (
    <>
      <TopBar />
      <Hero />
      <Toc />
      <main>
        <Problem />
        <Stakeholders />
        <Inquiry />
        <Ideas />
        <Iteration />
        <Evaluation />
        <Reflection />
        <References />
      </main>
      <Footer />
      <DraftBar />
    </>
  );
}
