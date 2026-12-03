import axios from "axios";
import { useEffect, useState } from "react";                     // CHANGED: added useEffect
import usersService from "../services/auth.service";
import userStorage from "../utils/userStorage";
import { useNavigate } from "react-router";

const Login = () => {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const navigate = useNavigate();

  // ADDED: hide the error 4 seconds after it appears. Each new message restarts the timer,
  // and the cleanup cancels the old one, so a second error always gets its full 4 seconds.
  useEffect(() => {
    if (!errorMessage) return;
    const timer = setTimeout(() => setErrorMessage(null), 4000);
    return () => clearTimeout(timer);
  }, [errorMessage]);

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    try {
      const user = await usersService.login({ username, password });
      userStorage.saveUser(user);
      void navigate('/dashboard', { replace: true });
    } catch (error) {
      if (axios.isAxiosError<{ error: { message: string } }>(error) && error.response) {
        setErrorMessage(error.response.data.error.message);   // CHANGED: the setTimeout moved into the useEffect above
      } else {
        setErrorMessage('Something went wrong. Please try again.');
      }
    }
  };

  return (
    <div
      className="w-full py-20 px-4 sm:py-28 flex items-center justify-center bg-[radial-gradient(#c3c6d7_1.5px,transparent_1.5px)] bg-size-[24px_24px]">
      <div
        className="w-full max-w-md bg-surface-container-lowest border-[3px] border-on-surface shadow-[6px_6px_0px_#1b1b21] p-8 sm:p-10">
        <div className="mb-8">
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">Login</h1>
        </div>
        <div className="mb-8">
          {/* CHANGED: <p role="alert"> instead of <h2>, so screen readers announce it and tests can find it */}
          {errorMessage && <p role="alert" className="font-bold text-red-500">{errorMessage}</p>}
        </div>
        {/* CHANGED: void handleSubmit(e), for the no-misused-promises lint rule */}
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-6" id="login-form">
          <div className="flex flex-col gap-2">
            <label className="font-label-md text-label-md uppercase text-on-surface" htmlFor="username">
              Username
            </label>
            <input
              className="w-full bg-surface-container-lowest text-on-surface font-body-md text-body-md border-2 border-on-surface px-4 py-3 rounded-none focus:outline-none focus:border-primary placeholder:text-outline"
              id="username"
              name="username"
              placeholder="pixel_builder"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-label-md text-label-md uppercase text-on-surface" htmlFor="password">
              Password
            </label>
            <input
              className="w-full bg-surface-container-lowest text-on-surface font-body-md text-body-md border-2 border-on-surface px-4 py-3 rounded-none focus:outline-none focus:border-primary placeholder:text-outline"
              id="password"
              name="password"
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            className="w-full mt-2 bg-primary text-on-primary font-label-lg text-label-lg uppercase py-3.5 px-6 border-2 border-on-surface shadow-[4px_4px_0px_#1b1b21] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_#1b1b21] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0px_#1b1b21] transition-all cursor-pointer rounded-none"
            id="submit-btn" type="submit">
            Submit
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;