// Fondo difuminado global. Sin JS: se pinta en el servidor.
export default function PageBackdrop() {
  return (
    <div className="page-backdrop" aria-hidden="true">
      <div className="page-backdrop__img" style={{ backgroundImage: "url(/bg-glass.jpg)" }} />
    </div>
  );
}
