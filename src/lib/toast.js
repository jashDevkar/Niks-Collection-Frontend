import { Bounce, toast } from "react-toastify";

// One place for app messages. The message doubles as the toast id, so the same
// message isn't stacked twice (double clicks, React StrictMode).
const show = (kind) => (message) => toast[kind](message, { toastId: `${kind}:${message}` });

const messageOf = (errorOrMessage) =>
  typeof errorOrMessage === "string" ? errorOrMessage : errorOrMessage?.message || "Something went wrong. Try again.";

export const notify = {
  success: show("success"),
  info: show("info"),
  error: (errorOrMessage) => show("error")(messageOf(errorOrMessage)),
};

// Settings for the single <ToastContainer> in Providers.
export const toastContainerProps = {
  position: "top-right",
  autoClose: 4000,
  newestOnTop: true,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  theme: "light",
  transition: Bounce,
};
