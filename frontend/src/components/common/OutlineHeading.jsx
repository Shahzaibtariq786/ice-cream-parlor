/* Heading that turns into an outline (transparent fill) on hover.
   Use it on large headings (about 28px and up) so the outline stays crisp.

   Usage:
     <OutlineHeading as="h1" className="text-display">Sweet. Savoury. Yours.</OutlineHeading>
     <OutlineHeading>Manage Products</OutlineHeading>      // renders an h2

   Colours and stroke width are set in index.css (--color-heading-outline, --heading-stroke).
   The effect is skipped on touch devices and with reduced motion. */
function OutlineHeading({ as: Tag = "h2", className = "", children, ...props }) {
  return (
    <Tag className={`outline-heading font-heading ${className}`} {...props}>
      {children}
    </Tag>
  );
}

export default OutlineHeading;
