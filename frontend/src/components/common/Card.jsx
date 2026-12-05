/* A card with the Sweet Scoops 2px border + solid shadow.

   tone: "surface" (default: tables, forms) | "blue" | "lemon" | "mint" | "strip"
   In dark mode the tones become coal / garnet-deep automatically (see index.css).
   title: optional heading; it gets the outline effect when the card is hovered.

   Usage:
     <Card tone="lemon" title="Overview">...</Card>
     <Card tone="strip" className="p-4">...</Card>                                    */
const TONES = ["surface", "blue", "lemon", "mint", "strip"];

function Card({ tone = "surface", title, as: Tag = "div", className = "", children, ...props }) {
  const safeTone = TONES.includes(tone) ? tone : "surface";

  return (
    <Tag
      data-tone={safeTone === "surface" ? undefined : safeTone}
      className={`card ${className}`}
      {...props}
    >
      {title && <h3 className="card-title">{title}</h3>}
      {children}
    </Tag>
  );
}

export default Card;
