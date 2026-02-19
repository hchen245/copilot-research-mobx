import { FormEvent, useState } from "react";
import { observer } from "mobx-react-lite";
import routeStore from "../stores/route";
import userStore from "../stores/user";

const Login = observer(() => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginFailed, setLoginFailed] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginFailed(false);

    const success = await userStore.login(username, password);

    if (!success) {
      setLoginFailed(true);
      return;
    }

    routeStore.navigate("/");
  };

  return (
    <div>
      <h1>User Login</h1>
      <form
        onSubmit={handleSubmit}
        style={{
          width: "320px",
          maxWidth: "100%",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          backgroundColor: "#ffffff",
          padding: "16px",
          borderRadius: "10px",
          border: "1px solid #e2e8f0",
        }}
      >
        <label htmlFor="username" style={{ color: "#334155", fontWeight: 600 }}>
          Username
        </label>
        <input
          id="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          style={{
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            height: "36px",
            padding: "0 10px",
            outline: "none",
          }}
        />

        <label htmlFor="password" style={{ color: "#334155", fontWeight: 600 }}>
          Password
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          style={{
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            height: "36px",
            padding: "0 10px",
            outline: "none",
          }}
        />

        <button
          type="submit"
          className="login-submit-btn"
          disabled={userStore.isLoggingIn}
          style={{
            marginTop: "8px",
            border: "none",
            borderRadius: "8px",
            height: "38px",
            background: "linear-gradient(90deg, #2563eb 0%, #1d4ed8 100%)",
            color: "#ffffff",
            fontWeight: 600,
            cursor: userStore.isLoggingIn ? "not-allowed" : "pointer",
            opacity: userStore.isLoggingIn ? 0.7 : 1,
          }}
        >
          {userStore.isLoggingIn ? "Logging in..." : "Login"}
        </button>
        {loginFailed ? <span style={{ color: "#dc2626" }}>Login failed</span> : null}
      </form>
    </div>
  );
});

export default Login;