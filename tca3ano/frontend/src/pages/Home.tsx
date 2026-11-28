import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm font-medium text-gray-500">
          Plataforma de calistenia
        </p>

        <h1 className="mt-2 text-4xl font-bold tracking-tight">
          Bem-vindo ao Calisthenics!
        </h1>

        <p className="mt-3 max-w-2xl text-lg text-gray-600">
          Organize seus exercícios, monte seus treinos e mantenha
          tudo em um só lugar.
        </p>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            Exercícios
          </h2>

          <p className="mt-2 text-gray-600">
            Consulte os exercícios disponíveis e veja suas
            informações.
          </p>

          <Link
            to="/exercises"
            className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700"
          >
            Ver exercícios →
          </Link>
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            Meus treinos
          </h2>

          <p className="mt-2 text-gray-600">
            Crie, organize e edite seus treinos de calistenia.
          </p>

          <Link
            to="/workouts"
            className="mt-6 inline-block rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700"
          >
            Ver meus treinos →
          </Link>
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-semibold">
              Meu perfil
            </h2>

            <p className="mt-1 text-gray-600">
              Gerencie seu nome, email e senha.
            </p>
          </div>

          <Link
            to="/profile"
            className="rounded-lg border px-5 py-2.5 text-center font-medium transition hover:bg-gray-100"
          >
            Acessar perfil →
          </Link>
        </div>
      </section>
    </div>
  );
}