import axios from "axios";
import { useState } from "react";
import usersService from "../services/auth.service";
import userStorage from "../utils/userStorage";
import { useNavigate } from "react-router";

const Login = () => {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    
    try {
      const user = await usersService.login({ username, password });
      userStorage.saveUser(user);
      void navigate('/dashboard', { replace: true });
      
    } catch (error) {
      if (axios.isAxiosError<{ error: { message: string } }>(error) && error.response) {
        setErrorMessage(error.response.data.error.message);
      } else {
        setErrorMessage('Something went wrong. Please try again.');
      }
    }
  };

  return (
    <div>
      <h1>Login</h1>
      { errorMessage && <p role="alert">{errorMessage}</p> }
      <form onSubmit={(e) => void handleSubmit(e)}>
        <div>
          <label htmlFor="username">Username</label>
          <input
            id="username"
            name="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit">Log in</button>
      </form>
    </div>
  );
};

export default Login;