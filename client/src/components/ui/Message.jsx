// A short note for empty lists and errors, with an optional action below it.
const Message = ({ title, text, children }) => {
  return (
    <div className="message">
      <h2>{title}</h2>
      {text && <p>{text}</p>}
      {children}
    </div>
  );
};

export default Message;
