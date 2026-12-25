const reasons = [
  {
    icon: "bi-box-seam",
    title: "Audio and wearables in one place",
    text: "Headphones, earbuds, speakers and smart watches from the brands people ask for.",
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
  return (
    <div className="page about">
      <h1 className="section-title">About Shoppy</h1>
      <p className="about-lead">
        Shoppy is an online store for headphones, earbuds, speakers and smart
        watches. We keep the range small, show honest prices and make ordering
        simple.
      </p>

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
