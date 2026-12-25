import { useSelector } from "react-redux";
import { selectStore } from "../store/catalogSlice";

const reasons = [
  {
    icon: "bi-box-seam",
    title: "A small, chosen range",
    text: "We list the products people ask for instead of everything there is.",
  },
  {
    icon: "bi-tag",
    title: "Clear prices",
    text: "The price on the product is the price you pay at checkout.",
  },
  {
    icon: "bi-truck",
    title: "Delivered to your door",
    text: "Pay online or with cash on delivery, and follow the order from your account.",
  },
];

const AboutPage = () => {
  const store = useSelector(selectStore);

  return (
    <div className="page about">
      <h1 className="section-title">About {store.name}</h1>
      {store.tagline && <p className="about-lead">{store.tagline}</p>}

      <div className="about-reasons">
        {reasons.map((reason) => (
          <div key={reason.title} className="about-reason">
            <i className={`bi ${reason.icon}`} aria-hidden="true" />
            <h2>{reason.title}</h2>
            <p>{reason.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AboutPage;
