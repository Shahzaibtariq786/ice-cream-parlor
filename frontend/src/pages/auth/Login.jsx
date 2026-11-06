import PageTitle from "../../components/common/PageTitle";

function Login() {
  return (
    <section className="mx-auto max-w-md rounded-xl border border-pink-100 bg-white p-6 shadow-sm">
      <PageTitle title="Login" subtitle="Customer login form will go here." />
      <p className="text-sm text-gray-600">This is a starter page. Authentication will be connected in a later step.</p>
    </section>
  );
}

export default Login;
