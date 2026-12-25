import { Spinner } from "react-bootstrap";

const Loader = () => {
  return (
    <div className="loader" role="status">
      <Spinner animation="border" />
      <span className="visually-hidden">Loading</span>
    </div>
  );
};

export default Loader;
