import { useState } from "react";
import { Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearAuthError, closeAuthModal, signIn } from "../../store/authSlice";
import { selectStore } from "../../store/catalogSlice";
import { isAdmin } from "../../utils/roles";

// One form for both logging in and creating an account.
// Customers and store admins use the same form.
const AuthModal = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const store = useSelector(selectStore);
  const { isAuthModalOpen, isLoading, error } = useSelector((state) => state.auth);

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const isLogin = mode === "login";

  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    dispatch(clearAuthError());
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const result = await dispatch(signIn({ mode, email, password, name: name || undefined }));
    if (signIn.fulfilled.match(result)) {
      setPassword("");
      // customers stay where they are, admins go to the admin area
      if (isAdmin(result.payload)) navigate("/admin");
    }
  };

  return (
    <Modal show={isAuthModalOpen} onHide={() => dispatch(closeAuthModal())} centered>
      <Modal.Header closeButton>
        <Modal.Title>{isLogin ? "Log in" : "Create account"}</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <label className="field">
              Name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
              />
            </label>
          )}

          <label className="field">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={isLogin ? "current-password" : "new-password"}
              minLength={isLogin ? undefined : 8}
              required
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="button button-primary button-full" disabled={isLoading}>
            {isLoading ? "Please wait" : isLogin ? "Log in" : "Create account"}
          </button>
        </form>

        <p className="auth-switch">
          {isLogin ? `New to ${store.name}?` : "Already have an account?"}{" "}
          <button type="button" className="link-button" onClick={switchMode}>
            {isLogin ? "Create an account" : "Log in"}
          </button>
        </p>
      </Modal.Body>
    </Modal>
  );
};

export default AuthModal;
