import Scoper from "@/components/Scoper";

export default function Home() {
  return (
    <main>
      <header>
        <p className="notice">Internship assessment prototype. Not the official Cynbit website. Please use test data only.</p>
        <h1>Scope your project in <em>two minutes</em></h1>
        <p className="lead">Four short questions. You get a project brief, and the team gets what it needs for a useful first call.</p>
      </header>
      <Scoper />
    </main>
  );
}
