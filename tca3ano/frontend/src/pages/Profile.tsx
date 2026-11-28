import { useEffect, useState } from "react";
import { api } from "../services/api";

interface User {
  id: number;
  name: string;
  email: string;
  role_id: number;
}

export default function Profile() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameMessage, setNameMessage] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await api.get("/profile");

        setUser(response.data.user);
        setName(response.data.user.name);
      } catch {
        setError("Não foi possível carregar o perfil.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  async function handleSaveName() {
    setNameMessage("");

    if (!name.trim()) {
      setNameMessage("Digite um nome.");
      return;
    }

    setSavingName(true);

    try {
      const response = await api.put("/profile", {
        name,
      });

      setUser(response.data.user);
      setNameMessage("Nome atualizado com sucesso.");
    } catch {
      setNameMessage("Não foi possível atualizar o nome.");
    } finally {
      setSavingName(false);
    }
  }

  async function handleChangePassword() {
    setPasswordMessage("");

    if (!currentPassword || !newPassword || !passwordConfirmation) {
      setPasswordMessage("Preencha todos os campos.");
      return;
    }

    if (newPassword !== passwordConfirmation) {
      setPasswordMessage("As novas senhas não coincidem.");
      return;
    }

    setSavingPassword(true);

    try {
      const response = await api.put("/profile/password", {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: passwordConfirmation,
      });

      setPasswordMessage(response.data.message);

      setCurrentPassword("");
      setNewPassword("");
      setPasswordConfirmation("");
    } catch (error: any) {
      setPasswordMessage(
        error.response?.data?.message ||
        "Não foi possível alterar a senha."
      );
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-gray-900" />

          <p className="mt-4 text-sm font-medium text-gray-600">
            Carregando perfil...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  if (!user) {
    return <p>Usuário não encontrado.</p>;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-sm font-medium text-gray-500">
          Conta
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          Meu perfil
        </h1>

        <p className="mt-2 text-gray-600">
          Gerencie suas informações pessoais e sua senha.
        </p>
      </div>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">
          Informações pessoais
        </h2>

        <div className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Nome
            </label>

            <input
              id="name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              value={user.email}
              disabled
              className="w-full cursor-not-allowed rounded-lg border bg-gray-100 px-4 py-2.5 text-gray-500"
            />

            <p className="mt-1.5 text-xs text-gray-500">
              O email não pode ser alterado.
            </p>
          </div>

          <div>
            <button
              onClick={handleSaveName}
              disabled={savingName}
              className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingName ? "Salvando..." : "Salvar nome"}
            </button>

            {nameMessage && (
              <p className="mt-3 text-sm text-gray-600">
                {nameMessage}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">
          Alterar senha
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Para alterar sua senha, informe sua senha atual.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="currentPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Senha atual
            </label>

            <input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(event) =>
                setCurrentPassword(event.target.value)
              }
              className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
            />
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Nova senha
            </label>

            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(event) =>
                setNewPassword(event.target.value)
              }
              className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
            />
          </div>

          <div>
            <label
              htmlFor="passwordConfirmation"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Confirmar nova senha
            </label>

            <input
              id="passwordConfirmation"
              type="password"
              value={passwordConfirmation}
              onChange={(event) =>
                setPasswordConfirmation(event.target.value)
              }
              className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900 focus:ring-1 focus:ring-gray-900"
            />
          </div>

          <div>
            <button
              onClick={handleChangePassword}
              disabled={savingPassword}
              className="rounded-lg bg-gray-900 px-5 py-2.5 font-medium text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {savingPassword
                ? "Alterando..."
                : "Alterar senha"}
            </button>

            {passwordMessage && (
              <p className="mt-3 text-sm text-gray-600">
                {passwordMessage}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}