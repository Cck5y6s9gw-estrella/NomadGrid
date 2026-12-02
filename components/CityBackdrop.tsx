import { imgW } from "@/lib/img";

// Fondo difuminado con la foto de la ciudad: se superpone al global y cambia
// en cada pagina de ciudad.
export default function CityBackdrop({ image }: { image: string }) {
  return (
    <div className="page-backdrop page-backdrop--city" aria-hidden="true">
      <div className="page-backdrop__img" style={{ backgroundImage: `url(${imgW(image, 640, 60)})` }} />
    </div>
  );
}
