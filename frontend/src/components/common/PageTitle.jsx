function PageTitle({ title, subtitle }) {
  return (
    <div className="mb-6">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

export default PageTitle;
