import { Link } from "react-router-dom";
import PageTitle from "../../components/common/PageTitle";
import Button from "../../components/common/Button";

function Home() {
  return (
    <section className="rounded-2xl bg-pink-100 px-6 py-14 text-center">
      <p className="mb-3 font-semibold uppercase tracking-widest text-pink-700">Welcome to Sweet Scoops</p>
      <PageTitle title="A little happiness in every scoop" subtitle="Discover your favourite ice cream flavours." />
      <Link to="/products"><Button>Explore products</Button></Link>
    </section>
  );
}

export default Home;
