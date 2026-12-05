import OutlineHeading from "./OutlineHeading";

function PageTitle({ title, subtitle }) {
  return (
    <div className="mb-6">
      <OutlineHeading as="h1">{title}</OutlineHeading>
      {subtitle && <p className="mt-1 text-body-md text-muted">{subtitle}</p>}
    </div>
  );
}

export default PageTitle;
